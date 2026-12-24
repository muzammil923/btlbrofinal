import cron from 'node-cron';
import { processReminders } from './workflow.js';
import { isPaymentsConfigured } from './payu.js';

let task = null;

export function runReminderSweep(now = new Date()) {
  try {
    return processReminders(now);
  } catch (err) {
    console.error('[workflow-reminders] sweep failed:', err.message);
    return [];
  }
}

export function startWorkflowReminders() {
  if (task) return task;
  task = cron.schedule('* * * * *', () => runReminderSweep());
  console.log(`[workflow-reminders] started (payment provider configured: ${isPaymentsConfigured()})`);
  return task;
}

export function stopWorkflowReminders() {
  if (task) { task.stop(); task = null; }
}

export default { startWorkflowReminders, stopWorkflowReminders, runReminderSweep };
