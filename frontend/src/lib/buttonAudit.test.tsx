import { describe, it, expect, beforeEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

// Minimal DOM & Browser Globals Shim for React 19 createRoot in Node Vitest
function installDomShim() {
  const store = new Map<string, string>();
  const localStorageMock = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };

  const listeners = new Map<string, Set<(e: any) => void>>();

  class MiniNode {
    nodeType: number;
    nodeName: string;
    tagName: string;
    parentNode: MiniNode | null = null;
    childNodes: MiniNode[] = [];
    attributes: Record<string, string> = {};
    style: Record<string, string> = {};
    _text = '';
    _value = '';
    _checked = false;
    _disabled = false;
    _listeners = new Map<string, Set<(e: any) => void>>();
    ownerDocument: any;
    classList = {
      _set: new Set<string>(),
      add: (...cls: string[]) => cls.forEach((c) => this.classList._set.add(c)),
      remove: (...cls: string[]) => cls.forEach((c) => this.classList._set.delete(c)),
      toggle: (c: string, force?: boolean) => {
        if (force === true) this.classList._set.add(c);
        else if (force === false) this.classList._set.delete(c);
        else if (this.classList._set.has(c)) this.classList._set.delete(c);
        else this.classList._set.add(c);
        return this.classList._set.has(c);
      },
      contains: (c: string) => this.classList._set.has(c),
    };

    constructor(nodeType: number, name: string, doc: any) {
      this.nodeType = nodeType;
      this.nodeName = name;
      this.tagName = name;
      this.ownerDocument = doc;
    }

    get firstChild() {
      return this.childNodes[0] || null;
    }
    get nextSibling() {
      if (!this.parentNode) return null;
      const idx = this.parentNode.childNodes.indexOf(this);
      return this.parentNode.childNodes[idx + 1] || null;
    }
    get textContent(): string {
      if (this.nodeType === 3 || this.nodeType === 8) return this._text;
      return this.childNodes.map((c) => c.textContent).join('');
    }
    set textContent(v: string) {
      if (this.nodeType === 3 || this.nodeType === 8) {
        this._text = String(v ?? '');
      } else {
        this.childNodes = [];
        if (v !== '' && v !== null && v !== undefined) {
          this.appendChild(new MiniNode(3, '#text', this.ownerDocument));
          this.childNodes[0]._text = String(v);
        }
      }
    }
    get nodeValue() {
      return this._text;
    }
    set nodeValue(v: string) {
      this._text = String(v ?? '');
    }
    get value() {
      return this._value;
    }
    set value(v: string) {
      this._value = String(v ?? '');
    }
    get checked() {
      return this._checked;
    }
    set checked(v: boolean) {
      this._checked = Boolean(v);
    }
    get disabled() {
      return this._disabled || 'disabled' in this.attributes;
    }
    set disabled(v: boolean) {
      this._disabled = Boolean(v);
      if (v) this.attributes.disabled = '';
      else delete this.attributes.disabled;
    }

    setAttribute(k: string, v: string) {
      this.attributes[k] = String(v);
      if (k === 'disabled') this._disabled = true;
      if (k === 'class') {
        this.classList._set = new Set(String(v).split(/\s+/).filter(Boolean));
      }
    }
    getAttribute(k: string) {
      return k in this.attributes ? this.attributes[k] : null;
    }
    removeAttribute(k: string) {
      delete this.attributes[k];
      if (k === 'disabled') this._disabled = false;
    }
    hasAttribute(k: string) {
      return k in this.attributes;
    }
    appendChild(child: MiniNode) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.childNodes.push(child);
      return child;
    }
    insertBefore(newNode: MiniNode, refNode: MiniNode | null) {
      if (!refNode) return this.appendChild(newNode);
      if (newNode.parentNode) newNode.parentNode.removeChild(newNode);
      const idx = this.childNodes.indexOf(refNode);
      newNode.parentNode = this;
      if (idx === -1) this.childNodes.push(newNode);
      else this.childNodes.splice(idx, 0, newNode);
      return newNode;
    }
    removeChild(child: MiniNode) {
      const idx = this.childNodes.indexOf(child);
      if (idx !== -1) {
        this.childNodes.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    addEventListener(type: string, fn: (e: any) => void) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type)!.add(fn);
    }
    removeEventListener(type: string, fn: (e: any) => void) {
      this._listeners.get(type)?.delete(fn);
    }
    dispatchEvent(event: any) {
      event.target = event.target || this;
      let cur: MiniNode | null = this;
      while (cur) {
        event.currentTarget = cur;
        const set = cur._listeners.get(event.type);
        if (set) {
          for (const fn of set) fn(event);
        }
        if (event._stopped || !event.bubbles) break;
        cur = cur.parentNode;
      }
      return true;
    }
    focus() {}
    blur() {}
    scrollTo() {}
    getBoundingClientRect() {
      return { top: 0, left: 0, width: 100, height: 40, right: 100, bottom: 40 };
    }
  }

  const doc: any = {
    nodeType: 9,
    documentElement: null as any,
    body: null as any,
    head: null as any,
    activeElement: null as any,
    createElement: (tag: string) => new MiniNode(1, tag.toUpperCase(), doc),
    createElementNS: (_ns: string, tag: string) => new MiniNode(1, tag.toUpperCase(), doc),
    createTextNode: (text: string) => {
      const n = new MiniNode(3, '#text', doc);
      n._text = String(text ?? '');
      return n;
    },
    createComment: (text: string) => {
      const n = new MiniNode(8, '#comment', doc);
      n._text = String(text ?? '');
      return n;
    },
    createEvent: () => ({ initEvent: () => {} }),
    addEventListener: (type: string, fn: (e: any) => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener: (type: string, fn: (e: any) => void) => {
      listeners.get(type)?.delete(fn);
    },
    getElementById: () => null,
    querySelectorAll: () => [],
  };

  doc.documentElement = new MiniNode(1, 'HTML', doc);
  doc.head = new MiniNode(1, 'HEAD', doc);
  doc.body = new MiniNode(1, 'BODY', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  doc.defaultView = globalThis;

  class MiniEvent {
    type: string;
    bubbles: boolean;
    cancelable: boolean;
    target: any = null;
    currentTarget: any = null;
    defaultPrevented = false;
    _stopped = false;
    constructor(type: string, init: any = {}) {
      this.type = type;
      this.bubbles = Boolean(init.bubbles);
      this.cancelable = Boolean(init.cancelable);
    }
    preventDefault() {
      this.defaultPrevented = true;
    }
    stopPropagation() {
      this._stopped = true;
    }
  }

  const winListeners = new Map<string, Set<(e: any) => void>>();
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    window: globalThis,
    document: doc,
    localStorage: localStorageMock,
    addEventListener: (type: string, fn: (e: any) => void) => {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type)!.add(fn);
    },
    removeEventListener: (type: string, fn: (e: any) => void) => {
      winListeners.get(type)?.delete(fn);
    },
    dispatchEvent: (event: any) => {
      const set = winListeners.get(event?.type);
      if (set) for (const fn of set) fn(event);
      return true;
    },
    Event: MiniEvent,
    MouseEvent: MiniEvent,
    CustomEvent: class extends MiniEvent {
      detail: any;
      constructor(t: string, init: any = {}) {
        super(t, init);
        this.detail = init.detail;
      }
    },
    Node: MiniNode,
    Element: MiniNode,
    HTMLElement: MiniNode,
    SVGElement: MiniNode,
    HTMLInputElement: MiniNode,
    HTMLButtonElement: MiniNode,
    HTMLTextAreaElement: MiniNode,
    HTMLSelectElement: MiniNode,
    HTMLIFrameElement: class {},
    requestAnimationFrame: (cb: () => void) => setTimeout(cb, 0),
    cancelAnimationFrame: (id: any) => clearTimeout(id),
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
  });

  return { doc, localStorageMock, MiniNode };
}

const { doc, localStorageMock } = installDomShim();

function findAll(root: any, predicate: (n: any) => boolean): any[] {
  const out: any[] = [];
  if (predicate(root)) out.push(root);
  for (const c of root.childNodes || []) out.push(...findAll(c, predicate));
  return out;
}

function findButton(root: any, textOrAria: string): any {
  const btns = findAll(root, (n) => n.tagName === 'BUTTON');
  return btns.find(
    (b) =>
      b.getAttribute('aria-label') === textOrAria ||
      b.textContent.trim().includes(textOrAria)
  );
}

async function clickEl(el: any) {
  expect(el).toBeTruthy();
  const ev = new (globalThis as any).MouseEvent('click', { bubbles: true, cancelable: true });
  await act(async () => {
    el.dispatchEvent(ev);
  });
}

vi.mock('../lib/audioEngine', () => ({
  audioEngine: {
    playTone: vi.fn(),
    playChime: vi.fn(),
    playCountdownTick: vi.fn(),
    playSuccessFanfare: vi.fn(),
    playKaiVoice: vi.fn(),
  },
}));

vi.mock('../components/kai/TalkToFitPoseThumb', () => ({
  TalkToFitPoseThumb: ({ alt }: { alt: string }) => React.createElement('div', { 'data-mock-thumb': alt }),
}));

vi.mock('../components/kai/TalkToFitPlayer3D', () => ({
  TalkToFitPlayer3D: ({ kaiId }: { kaiId: string }) => React.createElement('div', { 'data-mock-3d': kaiId }),
}));

vi.mock('../components/StretchAnimationVisual', () => ({
  StretchAnimationVisual: () => React.createElement('div', { 'data-mock-stretch': 'true' }),
}));

vi.mock('../components/ClerkAuthComponents', () => ({
  hasClerk: false,
  ClerkSignInButton: ({ children }: { children: React.ReactNode }) => React.createElement(React.Fragment, null, children),
  ClerkUserWatcher: () => null,
}));

import { FactionHomeScreen } from '../components/FactionHomeScreen';
import { FactionActivityView } from '../components/FactionActivityView';
import { FactionProfileView } from '../components/FactionProfileView';
import { AuthScreen } from '../components/AuthScreen';
import { UpgradeProModal, NotificationSettingsModal } from '../components/FactionModals';
import { FactionWorkoutView } from '../components/FactionWorkoutView';

const mockUser: any = {
  id: 1,
  name: 'Test Athlete',
  email: 'test@example.com',
  is_pro: 0,
  active_skill_id: 'push_up',
  mastered_skills: [],
};

describe('Button Audit Click-Verify Tests (Stage 2)', () => {
  let container: any;
  let root: Root;

  beforeEach(() => {
    localStorageMock.clear();
    doc.documentElement.classList._set.clear();
    container = doc.createElement('div');
    doc.body.appendChild(container);
    root = createRoot(container);
  });

  async function renderComponent(el: React.ReactElement) {
    await act(async () => {
      root.render(el);
    });
  }

  it('1. Upgrade Now calls onOpenUpgradeModal', async () => {
    const onOpenUpgradeModal = vi.fn();
    await renderComponent(
      <FactionHomeScreen
        user={mockUser}
        onGoToWorkouts={vi.fn()}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={onOpenUpgradeModal}
      />
    );
    await clickEl(findButton(container, 'Upgrade Now'));
    expect(onOpenUpgradeModal).toHaveBeenCalled();
  });

  it('2. Help (?) opens in-app Help modal with support email and /contact.html link', async () => {
    await renderComponent(
      <FactionHomeScreen
        user={mockUser}
        onGoToWorkouts={vi.fn()}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={vi.fn()}
      />
    );
    await clickEl(findButton(container, 'Help'));
    expect(container.textContent).toContain('KAI Mastery Help');
    expect(container.textContent).toContain('support@kaimastery.com');
    const links = findAll(container, (n) => n.tagName === 'A' && n.getAttribute('href') === '/contact.html');
    expect(links.length).toBeGreaterThan(0);
  });

  it('3. Water history shows empty state, then persists +250 ml and shows Saved on this device', async () => {
    await renderComponent(<FactionActivityView user={mockUser} />);
    await clickEl(findButton(container, 'Water history'));
    expect(container.textContent).toContain('No water logged yet.');
    await clickEl(findButton(container, 'Close water history'));

    await clickEl(findButton(container, '+250 ml'));
    expect(container.textContent).toContain('Saved on this device');
    await clickEl(findButton(container, 'Water history'));
    expect(container.textContent).toContain('0.25 L');
    expect(container.textContent).toContain('Saved on this device');
  });

  it('4. Workout History shows empty state when no workouts are logged', async () => {
    await renderComponent(<FactionActivityView user={mockUser} />);
    await clickEl(findButton(container, 'History'));
    expect(container.textContent).toContain('No workouts logged yet.');
  });

  it('5. Enter Your Weight saves to localStorage and persists across reload into Weight History', async () => {
    await renderComponent(<FactionActivityView user={mockUser} />);
    await clickEl(findButton(container, 'Enter Your Weight'));
    expect(container.textContent).toContain('Log your weight');
    await clickEl(findButton(container, 'Done'));

    expect(container.textContent).toContain('Weight log saved on this device');
    const stored = JSON.parse(localStorageMock.getItem('kai_mastery_weight_history') || '[]');
    expect(stored.length).toBe(1);

    // Simulate page reload by unmounting and mounting a fresh root
    await act(async () => {
      root.unmount();
    });
    const container2 = doc.createElement('div');
    const root2 = createRoot(container2);
    await act(async () => {
      root2.render(<FactionActivityView user={mockUser} />);
    });
    await clickEl(findButton(container2, 'Weight history'));
    expect(container2.textContent).toContain(`${stored[0].weight} kg`);
    expect(container2.textContent).toContain('Saved on this device');
  });

  it('6. Notification Bell opens empty state and Dark Mode toggle switches theme', async () => {
    await renderComponent(
      <FactionHomeScreen
        user={mockUser}
        onGoToWorkouts={vi.fn()}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={vi.fn()}
      />
    );
    await clickEl(findButton(container, 'Notifications'));
    expect(container.textContent).toContain('No notifications');
    await clickEl(findButton(container, 'Close notifications'));

    await clickEl(findButton(container, 'Switch to Dark Mode'));
    expect(doc.documentElement.classList.contains('dark')).toBe(true);
    expect(findButton(container, 'Switch to Light Mode')).toBeTruthy();
  });

  it('7. Forgot? in AuthScreen is disabled with COMING-SOON label', async () => {
    await renderComponent(<AuthScreen onAuthSuccess={vi.fn()} />);
    await clickEl(findButton(container, 'Sign In'));
    const forgotBtn = findButton(container, 'Password reset coming soon');
    expect(forgotBtn).toBeTruthy();
    expect(forgotBtn.disabled).toBe(true);
    expect(forgotBtn.textContent).toContain('Coming soon');
  });

  it('8. Pay in UpgradeProModal shows not-configured notice and does not grant Pro', async () => {
    const onSuccess = vi.fn();
    await renderComponent(<UpgradeProModal isOpen={true} onClose={vi.fn()} onSuccess={onSuccess} />);
    await clickEl(findButton(container, 'START PRO WITH'));
    const payBtn = findButton(container, 'Activate PRO');
    await clickEl(payBtn);
    expect(container.textContent).toContain('Online payments are not configured yet. Pro checkout is coming soon.');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('9. Save Reminders in NotificationSettingsModal persists to localStorage and shows saved on this device', async () => {
    await renderComponent(<NotificationSettingsModal isOpen={true} onClose={vi.fn()} />);
    const saveBtn = findAll(container, (n) => n.tagName === 'BUTTON' && n.textContent.includes('Save')).at(0);
    await clickEl(saveBtn);
    expect(container.textContent).toContain('Notification preferences saved on this device.');
    expect(localStorageMock.getItem('kai_notification_prefs_v1')).toBeTruthy();
  });

  it('10. FactionWorkoutView Search, Edit Workout Days, Workout Goal, and History all work', async () => {
    await renderComponent(<FactionWorkoutView user={mockUser} selectedLevel={1} />);

    // Search
    await clickEl(findButton(container, 'Search exercises'));
    const inputs = findAll(container, (n) => n.tagName === 'INPUT');
    expect(inputs.length).toBeGreaterThan(0);

    // Edit Workout Days
    await clickEl(findButton(container, 'More options'));
    await clickEl(findButton(container, 'Edit Workout Days'));
    expect(container.textContent).toContain('Workout days saved on this device.');
    await clickEl(findButton(container, 'Sun'));
    expect(JSON.parse(localStorageMock.getItem('kai_workout_days_v1') || '[]')).toContain('Sun');
    await clickEl(findButton(container, 'Close workout days'));

    // Workout Goal
    await clickEl(findButton(container, 'More options'));
    await clickEl(findButton(container, 'Workout Goal'));
    expect(container.textContent).toContain('Goal preferences saved on this device.');
    await clickEl(findButton(container, 'Close workout goal'));

    // History
    await clickEl(findButton(container, 'More options'));
    await clickEl(findButton(container, 'History'));
    expect(container.textContent).toContain('No workouts logged yet.');
  });

  it('11. Home Skill Levels replaces Challenges with 3D pose cards and gates L1-L6 free vs L7+ Pro', async () => {
    const onGoToWorkouts = vi.fn();
    const onOpenUpgradeModal = vi.fn();
    await renderComponent(
      <FactionHomeScreen
        user={mockUser}
        onGoToWorkouts={onGoToWorkouts}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={onOpenUpgradeModal}
      />
    );
    expect(container.textContent).not.toContain('30-DAY FIRST PULL-UP');
    expect(container.textContent).toContain('Skill Levels');

    await clickEl(findButton(container, 'Level 6'));
    expect(onGoToWorkouts).toHaveBeenCalledWith(6);

    await clickEl(findButton(container, 'Stage 2'));
    await clickEl(findButton(container, 'Level 7'));
    expect(onOpenUpgradeModal).toHaveBeenCalled();
  });

  it('12. See All in Skill Levels opens stage-wise modal instead of switching to Workouts tab', async () => {
    const onGoToWorkouts = vi.fn();
    await renderComponent(
      <FactionHomeScreen
        user={mockUser}
        onGoToWorkouts={onGoToWorkouts}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={vi.fn()}
      />
    );
    await clickEl(findButton(container, 'See All'));
    expect(onGoToWorkouts).not.toHaveBeenCalled();
    expect(container.textContent).toContain('All Skill Levels');
    expect(container.textContent).toContain('Stage 1: The Foundation');
    expect(container.textContent).toContain('Stage 4: Olympic & Apex');
  });

  it('13. Header shows streak count; lost streak shows video-restore popup for free users only (not Pro)', async () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86_400_000).toISOString().slice(0, 10);
    localStorageMock.setItem(
      `kai_streak_state_${mockUser.id}`,
      JSON.stringify({ lastActiveDate: threeDaysAgo, streakDays: 9 })
    );

    // Free user: sees restore streak popup
    await renderComponent(
      <FactionHomeScreen
        user={{ ...mockUser, is_pro: 0, streak_days: 1 }}
        onGoToWorkouts={vi.fn()}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={vi.fn()}
      />
    );
    expect(container.textContent).toContain('Your 9-Day Streak Was Paused');
    expect(container.textContent).toContain('Watch Video to Restore Streak');

    // Pro user: no ad restore popup, streak auto-protected at 9d
    localStorageMock.setItem(
      `kai_streak_state_${mockUser.id}`,
      JSON.stringify({ lastActiveDate: threeDaysAgo, streakDays: 9 })
    );
    await renderComponent(
      <FactionHomeScreen
        user={{ ...mockUser, is_pro: 1, streak_days: 1 }}
        onGoToWorkouts={vi.fn()}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={vi.fn()}
      />
    );
    expect(container.textContent).not.toContain('Watch Video to Restore Streak');
    expect(container.textContent).toContain('9d');
  });

  it('14. Today Activity See All navigates to Activity tab via onGoToActivity', async () => {
    const onGoToActivity = vi.fn();
    await renderComponent(
      <FactionHomeScreen
        user={mockUser}
        onGoToWorkouts={vi.fn()}
        onGoToActivity={onGoToActivity}
        onGoToDiet={vi.fn()}
        onOpenUpgradeModal={vi.fn()}
      />
    );
    await clickEl(findButton(container, 'See all today activity'));
    expect(onGoToActivity).toHaveBeenCalledTimes(1);
  });

  it('15. FactionActivityView displays stored workout history sessions with timestamps', async () => {
    localStorageMock.setItem(
      'kai_mastery_workout_history',
      JSON.stringify([
        {
          id: 'w-1',
          level: 3,
          title: 'Level 3: Pull-Up',
          date: new Date().toISOString(),
          durationMinutes: 20,
          setsCompleted: 5,
        },
      ])
    );
    await renderComponent(<FactionActivityView user={mockUser} />);
    expect(container.textContent).toContain('Level 3: Pull-Up');
    expect(container.textContent).toContain('5 sets');
    expect(container.textContent).toContain('20 min');
  });

  it('16. FactionProfileView renders only the evolving medal SVG badge (no text beside it) and updates through Stage 4', async () => {
    await renderComponent(
      <FactionProfileView
        user={{ ...mockUser, active_skill_id: 'muscle-up', mastered_skills: ['push-up', 'pull-ups'] }}
        onOpenUpgradeModal={vi.fn()}
        onOpenNotificationsModal={vi.fn()}
        onOpenLanguageModal={vi.fn()}
        onOpenOnboarding={vi.fn()}
        onLogout={vi.fn()}
      />
    );
    const badgeEl = findAll(container, (n) => n.getAttribute('data-testid') === 'profile-medals-card')[0];
    expect(badgeEl).toBeTruthy();
    expect(badgeEl.getAttribute('aria-label')).toContain('Cobalt Striker');
    expect(badgeEl.getAttribute('aria-label')).toContain('Level 7 (Bar Muscle-Up)');
    expect(container.textContent).not.toContain('Cobalt Striker');

    await renderComponent(
      <FactionProfileView
        user={{ ...mockUser, active_skill_id: 'maltese', mastered_skills: ['one-arm-muscle-up'] }}
        onOpenUpgradeModal={vi.fn()}
        onOpenNotificationsModal={vi.fn()}
        onOpenLanguageModal={vi.fn()}
        onOpenOnboarding={vi.fn()}
        onLogout={vi.fn()}
      />
    );
    const badgeEl4 = findAll(container, (n) => n.getAttribute('data-testid') === 'profile-medals-card')[0];
    expect(badgeEl4.getAttribute('aria-label')).toContain('Apex Immortal');
    expect(badgeEl4.getAttribute('aria-label')).toContain('Level 24 (Maltese & Victorian Cross)');
  });
});
