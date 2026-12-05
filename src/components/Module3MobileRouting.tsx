import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Home,
  ListTodo,
  Plus,
  Radio,
  Smartphone,
  User,
} from 'lucide-react';
import type {
  MobileRouteEvent,
  MobileScreenName,
  NetworkMode,
  TaskItem,
  TaskPriority,
  UserProfile,
} from '../types/capstone';

interface Module3MobileRoutingProps {
  currentUser: UserProfile;
  users: UserProfile[];
  tasks: TaskItem[];
  routingEvents: MobileRouteEvent[];
  networkMode: NetworkMode;
  onNetworkModeChange: (mode: NetworkMode) => void;
  onRouteRecorded: (event: MobileRouteEvent) => void;
  onCreateTask: (input: {
    title: string;
    description: string;
    assignee: string;
    assigneeId: string;
    priority: TaskPriority;
    deadline: string;
    moduleTag: string;
  }) => Promise<void>;
}

const ROUTE_SPECS: Array<{ screen: MobileScreenName; route: string; description: string }> = [
  { screen: 'Login', route: '/login', description: 'Credential authentication & JWT retrieval' },
  { screen: 'Home', route: '/home', description: 'Team overview, active sprint & sync status' },
  { screen: 'Tasks', route: '/tasks', description: 'Filterable collaborative task feed' },
  { screen: 'AddTask', route: '/tasks/add', description: 'Create & assign new task screen' },
  { screen: 'TaskDetail', route: '/tasks/detail', description: 'Inspect task progress & comments' },
  { screen: 'Profile', route: '/profile', description: 'Member identity, device & radio settings' },
];

export function Module3MobileRouting({
  currentUser,
  users,
  tasks,
  routingEvents,
  networkMode,
  onNetworkModeChange,
  onRouteRecorded,
  onCreateTask,
}: Module3MobileRoutingProps) {
  const [activeScreen, setActiveScreen] = useState<MobileScreenName>('Home');
  const [selectedTaskId, setSelectedTaskId] = useState<string>(tasks[0]?.id || 'TSK-101');
  const [cellTower, setCellTower] = useState<string>(
    networkMode === 'Offline' ? 'LOCAL-DEVICE' : networkMode === '4G' ? 'eNB-CHN-118' : 'gNB-CHN-402',
  );

  // Mobile Add Task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newAssigneeId, setNewAssigneeId] = useState(users[0]?.id || currentUser.id);
  const [newPriority, setNewPriority] = useState<TaskPriority>('High');
  const [newDeadline, setNewDeadline] = useState('2026-12-16');

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || tasks[0];

  async function navigateMobileScreen(target: MobileScreenName, handoff = false) {
    const prev = activeScreen;
    setActiveScreen(target);

    const tower =
      networkMode === 'Offline'
        ? 'LOCAL-DEVICE'
        : handoff
          ? networkMode === '5G'
            ? 'gNB-CHN-409'
            : 'eNB-CHN-124'
          : cellTower;
    setCellTower(tower);

    const hopPath =
      networkMode === 'Offline'
        ? ['Flutter Router', `Screen (${target})`, 'SQLite Local Store', 'Pending Queue']
        : networkMode === '4G'
          ? ['Flutter Router', `4G ${tower}`, 'Regional Core', `FastAPI /${target.toLowerCase()}`, 'MySQL']
          : ['Flutter Router', `5G ${tower}`, 'Edge Gateway', `FastAPI /${target.toLowerCase()}`, 'MySQL'];

    const transitionMs = networkMode === 'Offline' ? 14 : networkMode === '5G' ? 34 : 86;
    const cacheSource = networkMode === 'Offline' ? 'SQLite Local Cache' : 'Network + SQLite';

    const localEvent: MobileRouteEvent = {
      id: `RTE-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      fromScreen: prev,
      toScreen: target,
      networkType: networkMode,
      cellTowerId: tower,
      handoffOccurred: handoff,
      routeHopPath: hopPath,
      transitionMs,
      cacheSource,
    };

    if (networkMode === 'Offline') {
      onRouteRecorded(localEvent);
      return;
    }

    try {
      const res = await fetch('/api/routing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(localEvent),
      });
      if (res.ok) {
        const data = await res.json();
        onRouteRecorded(data.event);
      } else {
        onRouteRecorded(localEvent);
      }
    } catch {
      onRouteRecorded(localEvent);
    }
  }

  async function handleMobileAddTask(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const assigneeObj = users.find((u) => u.id === newAssigneeId) || currentUser;
    await onCreateTask({
      title: newTitle.trim(),
      description: newDesc.trim() || 'Created from Mobile Routing AddTask screen.',
      assignee: assigneeObj.name,
      assigneeId: assigneeObj.id,
      priority: newPriority,
      deadline: newDeadline,
      moduleTag: 'Mobile Routing',
    });
    setNewTitle('');
    setNewDesc('');
    await navigateMobileScreen('Tasks');
  }

  const latestEvent = routingEvents[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Mobile Routing</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Navigate across Login, Home, Tasks, Add Task, Task Detail, and Profile screens while
            observing how mobile routing adapts server paths as 4G/5G/Offline connectivity changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['5G', '4G', 'Offline'] as NetworkMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onNetworkModeChange(mode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  networkMode === mode
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'Offline' ? 'Offline Cache' : `Online (${mode})`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigateMobileScreen(activeScreen, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5" />
            Simulate Cell Handoff
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Mobile Companion + Route Stack & Handoff Path */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile Client Frame */}
        <div className="lg:col-span-5 flex flex-col items-center bg-white border border-slate-200 rounded-xl p-6">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <Smartphone className="w-4 h-4 text-blue-700" />
              Interactive Mobile Client
            </span>
            <span className="text-xs font-mono text-slate-500">
              Route: {ROUTE_SPECS.find((r) => r.screen === activeScreen)?.route}
            </span>
          </div>

          {/* Device Shell */}
          <div className="w-full max-w-[330px] rounded-[28px] border-[6px] border-slate-900 bg-slate-50 overflow-hidden shadow-sm">
            {/* Mobile Status Bar */}
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between text-[11px] font-mono">
              <span>06:05</span>
              <span>
                {networkMode === 'Offline' ? 'NO SIGNAL · SQLITE' : `${networkMode} · ${cellTower}`}
              </span>
            </div>

            {/* Mobile App Header */}
            <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
              {activeScreen === 'TaskDetail' || activeScreen === 'AddTask' ? (
                <button
                  type="button"
                  onClick={() => navigateMobileScreen('Tasks')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <span className="text-xs font-bold text-slate-900">TaskSync Mobile</span>
              )}

              <button
                type="button"
                onClick={() => navigateMobileScreen('AddTask')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-blue-700 text-white rounded-md cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Add Task
              </button>
            </div>

            {/* Mobile Viewport Content */}
            <div className="p-4 h-[380px] overflow-y-auto space-y-3">
              {activeScreen === 'Login' && (
                <div className="space-y-3 pt-4">
                  <h3 className="text-base font-bold text-slate-900">Sign In</h3>
                  <p className="text-xs text-slate-600">
                    Signed in as {currentUser.name} ({currentUser.rollNumber})
                  </p>
                  <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs space-y-1">
                    <p className="text-slate-500">Email</p>
                    <p className="font-mono text-slate-900 truncate">{currentUser.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateMobileScreen('Home')}
                    className="w-full py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg cursor-pointer"
                  >
                    Continue to Home Screen
                  </button>
                </div>
              )}

              {activeScreen === 'Home' && (
                <div className="space-y-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <p className="text-[11px] text-slate-500">Welcome back</p>
                    <p className="text-sm font-semibold text-slate-900">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-600 mt-1 tabular-nums">
                      {tasks.length} total tasks · {tasks.filter((t) => t.status === 'Completed').length}{' '}
                      completed
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => navigateMobileScreen('Tasks')}
                      className="p-3 bg-white border border-slate-200 rounded-lg text-left hover:border-blue-300 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-900">View Tasks</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Track team progress</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateMobileScreen('AddTask')}
                      className="p-3 bg-white border border-slate-200 rounded-lg text-left hover:border-blue-300 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-900">Add Task</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Assign & set deadline</p>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700">Recent Team Updates</p>
                    {tasks.slice(0, 3).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedTaskId(t.id);
                          navigateMobileScreen('TaskDetail');
                        }}
                        className="w-full text-left p-2.5 bg-white border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer"
                      >
                        <p className="text-xs font-medium text-slate-900 line-clamp-1">{t.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {t.assignee} · {t.status} · {t.progress}%
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeScreen === 'Tasks' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-slate-900">Team Tasks ({tasks.length})</h3>
                    <span className="text-[11px] text-slate-500">Tap to inspect</span>
                  </div>
                  {tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => {
                        setSelectedTaskId(task.id);
                        navigateMobileScreen('TaskDetail');
                      }}
                      className="w-full text-left p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 space-y-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                        <span>{task.id}</span>
                        <span>{task.priority}</span>
                      </div>
                      <p className="text-xs font-medium text-slate-900 line-clamp-2">{task.title}</p>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                        <span>{task.assignee}</span>
                        <span>{task.progress}%</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {activeScreen === 'AddTask' && (
                <form onSubmit={handleMobileAddTask} className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-900">Create New Task</h3>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Task title"
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                  <textarea
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Task description"
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                  <select
                    value={newAssigneeId}
                    onChange={(e) => setNewAssigneeId(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        Assign: {u.name}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                      className="px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                    <input
                      type="date"
                      value={newDeadline}
                      onChange={(e) => setNewDeadline(e.target.value)}
                      className="px-2 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 text-xs font-medium text-white bg-blue-700 rounded-lg cursor-pointer"
                  >
                    {networkMode === 'Offline' ? 'Save to Local SQLite Queue' : 'Save & Route to Tasks'}
                  </button>
                </form>
              )}

              {activeScreen === 'TaskDetail' && selectedTask && (
                <div className="space-y-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                    <p className="text-[11px] font-mono text-slate-500">
                      {selectedTask.id} · v{selectedTask.version}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900">{selectedTask.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{selectedTask.description}</p>
                    <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 space-y-1 tabular-nums">
                      <p>Assignee: {selectedTask.assignee}</p>
                      <p>Status: {selectedTask.status} ({selectedTask.progress}%)</p>
                      <p>Deadline: {selectedTask.deadline}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                    <p className="text-xs font-semibold text-slate-900">
                      Team Comments ({selectedTask.comments.length})
                    </p>
                    {selectedTask.comments.length === 0 ? (
                      <p className="text-[11px] text-slate-500">No comments yet.</p>
                    ) : (
                      selectedTask.comments.map((c) => (
                        <div key={c.id} className="text-[11px] border-t border-slate-100 pt-1.5">
                          <span className="font-medium text-slate-800">{c.authorName}: </span>
                          <span className="text-slate-600">{c.content}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeScreen === 'Profile' && (
                <div className="space-y-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
                    <p className="text-sm font-semibold text-slate-900">{currentUser.name}</p>
                    <p className="text-xs text-slate-600">{currentUser.role}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      Roll: {currentUser.rollNumber}
                    </p>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1 text-xs">
                    <p className="text-slate-500">Device Profile</p>
                    <p className="font-medium text-slate-900">{currentUser.deviceModel}</p>
                    <p className="text-slate-500 pt-1">Active Network Path</p>
                    <p className="font-mono text-blue-700">
                      {networkMode} · {cellTower}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateMobileScreen('Login')}
                    className="w-full py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Switch Account (/login)
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Bottom Navigation */}
            <div className="bg-white border-t border-slate-200 grid grid-cols-4 text-[11px]">
              {(
                [
                  { id: 'Home', label: 'Home', icon: Home },
                  { id: 'Tasks', label: 'Tasks', icon: ListTodo },
                  { id: 'AddTask', label: 'Add', icon: Plus },
                  { id: 'Profile', label: 'Profile', icon: User },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active =
                  activeScreen === tab.id || (tab.id === 'Tasks' && activeScreen === 'TaskDetail');
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateMobileScreen(tab.id)}
                    className={`py-2.5 flex flex-col items-center gap-0.5 cursor-pointer ${
                      active ? 'text-blue-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Named Routes Directory + Adaptive Network Hop Path */}
        <div className="lg:col-span-7 space-y-6">
          {/* Named Screen Routes */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-blue-700" />
                <h2 className="text-base font-semibold text-slate-900">Mobile Screen Route Map</h2>
              </div>
              <span className="text-xs text-slate-500">Click any route to jump</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ROUTE_SPECS.map((spec) => {
                const isCurrent = activeScreen === spec.screen;
                return (
                  <button
                    key={spec.screen}
                    type="button"
                    onClick={() => navigateMobileScreen(spec.screen)}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-blue-50/70 border-blue-300'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">{spec.screen}</span>
                      <code className="text-[11px] font-mono text-blue-700">{spec.route}</code>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{spec.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Adaptive Path Routing Visualizer */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Active Server Route Hop Path</h2>
              {latestEvent && (
                <span className="text-xs font-mono tabular-nums text-emerald-700 font-medium">
                  {latestEvent.transitionMs} ms · {latestEvent.cacheSource}
                </span>
              )}
            </div>

            {latestEvent && (
              <div className="flex flex-wrap items-center gap-2 p-4 bg-slate-900 rounded-lg text-xs font-mono text-slate-100">
                {latestEvent.routeHopPath.map((hop, idx) => (
                  <div key={`${hop}-${idx}`} className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700">{hop}</span>
                    {idx < latestEvent.routeHopPath.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-700">Recent Mobile Routing Transitions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">Transition</th>
                      <th className="py-2 pr-3 font-medium">Radio / Tower</th>
                      <th className="py-2 pr-3 font-medium">Handoff</th>
                      <th className="py-2 pr-3 font-medium text-right">Latency</th>
                      <th className="py-2 font-medium">Resolution Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {routingEvents.slice(0, 7).map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-50/70">
                        <td className="py-2 pr-3 font-medium text-slate-900 whitespace-nowrap">
                          {ev.fromScreen} → {ev.toScreen}
                        </td>
                        <td className="py-2 pr-3 font-mono text-slate-700 whitespace-nowrap">
                          {ev.networkType} · {ev.cellTowerId}
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap">
                          {ev.handoffOccurred ? (
                            <span className="text-amber-700 font-medium">Tower handoff</span>
                          ) : (
                            <span className="text-slate-500">Direct</span>
                          )}
                        </td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-right text-slate-900 whitespace-nowrap">
                          {ev.transitionMs} ms
                        </td>
                        <td className="py-2 text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {ev.cacheSource}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
