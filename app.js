/*
 * Shared utility functions for ZenithView Task Manager
 *
 * This file exposes functions for loading and saving application state to
 * localStorage, as well as common helpers used across all pages. Each
 * page should include this script before its own scripts so that these
 * helpers are available globally.
 */

const STORAGE_KEYS = {
  members: "zenithview_members",
  projects: "zenithview_projects",
  tasks: "zenithview_tasks",
  ideas: "zenithview_ideas",
  weekly: "zenithview_weekly"
};

/**
 * Load data from localStorage into memory. If any key does not exist or
 * fails to parse, it will default to an empty array. The returned
 * object contains three arrays: members, projects and tasks.
 */
function loadData() {
  let members = [];
  let projects = [];
  let tasks = [];
  let ideas = [];
  let weekly = {};
  try {
    members = JSON.parse(localStorage.getItem(STORAGE_KEYS.members)) || [];
  } catch (e) {
    console.warn("Failed to parse members from localStorage", e);
  }
  try {
    projects = JSON.parse(localStorage.getItem(STORAGE_KEYS.projects)) || [];
  } catch (e) {
    console.warn("Failed to parse projects from localStorage", e);
  }
  try {
    tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];
  } catch (e) {
    console.warn("Failed to parse tasks from localStorage", e);
  }
  try {
    ideas = JSON.parse(localStorage.getItem(STORAGE_KEYS.ideas)) || [];
  } catch (e) {
    console.warn("Failed to parse ideas from localStorage", e);
  }
  try {
    weekly = JSON.parse(localStorage.getItem(STORAGE_KEYS.weekly)) || {};
  } catch (e) {
    console.warn("Failed to parse weekly meeting from localStorage", e);
  }
  return { members, projects, tasks, ideas, weekly };
}

/**
 * Save the provided state back to localStorage. Accepts an object with
 * members, projects and tasks arrays. Only provided keys will be
 * persisted.
 *
 * @param {Object} state Partial state containing arrays to save
 */
function saveData(state) {
  if (state.members) {
    localStorage.setItem(STORAGE_KEYS.members, JSON.stringify(state.members));
  }
  if (state.projects) {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(state.projects));
  }
  if (state.tasks) {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks));
  }
  if (state.ideas) {
    localStorage.setItem(STORAGE_KEYS.ideas, JSON.stringify(state.ideas));
  }
  if (state.weekly) {
    localStorage.setItem(STORAGE_KEYS.weekly, JSON.stringify(state.weekly));
  }
}

/** Generate a unique identifier based on timestamp and random data */
function uid() {
  return (
    Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
  );
}

/**
 * Return today's date in ISO format (yyyy-mm-dd) using local timezone.
 */
function todayISO() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Format an ISO date string as dd/mm for display.
 *
 * @param {string} iso
 */
function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}`;
}

/**
 * Resolve a member ID into its display name. Returns "Unknown" if not found.
 *
 * @param {Array} members
 * @param {string} id
 */
function getMemberName(members, id) {
  const m = members.find((mm) => mm.id === id);
  return m ? m.name : "Unknown";
}

/**
 * Resolve a project ID into its display name. Returns "Unknown" if not found.
 *
 * @param {Array} projects
 * @param {string} id
 */
function getProjectName(projects, id) {
  const p = projects.find((pp) => pp.id === id);
  return p ? p.name : "Unknown";
}

/**
 * Compute aggregated metrics for the dashboard. The returned object
 * includes counts and statistics grouped by member.
 *
 * @param {Array} members
 * @param {Array} tasks
 * @returns {Object}
 */
function computeMetrics(members, tasks) {
  const metrics = {
    totalTasks: tasks.length,
    totalPlannedHours: 0,
    tasksCompleted: 0,
    perMember: {}
  };
  // Initialize per-member metrics
  members.forEach((m) => {
    metrics.perMember[m.id] = {
      name: m.name,
      plannedHours: 0,
      tasksAssigned: 0,
      tasksDone: 0
    };
  });
  // Loop tasks
  tasks.forEach((t) => {
    const memberMetrics = metrics.perMember[t.memberId];
    const hours = parseFloat(t.hours) || 0;
    metrics.totalPlannedHours += hours;
    if (memberMetrics) {
      memberMetrics.plannedHours += hours;
      memberMetrics.tasksAssigned += 1;
      if (t.status === "done") {
        memberMetrics.tasksDone += 1;
        metrics.tasksCompleted += 1;
      }
    } else {
      // handle tasks with missing member gracefully
      if (t.status === "done") {
        metrics.tasksCompleted += 1;
      }
      metrics.totalPlannedHours += hours;
    }
  });
  // Compute average completion per member
  Object.values(metrics.perMember).forEach((mm) => {
    mm.completionRate = mm.tasksAssigned
      ? (mm.tasksDone / mm.tasksAssigned) * 100
      : 0;
  });
  metrics.avgCompletionAll = metrics.totalTasks
    ? (metrics.tasksCompleted / metrics.totalTasks) * 100
    : 0;
  return metrics;
}