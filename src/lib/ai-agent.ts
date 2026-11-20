import { getKitchens, updateKitchen, addAILog } from './storage';
import { validateAndAnalyzeFSSAI } from './fssai';
import { sendTelegramMessage } from './telegram';
import { computeKitchenRanking } from './ranking';
import { AIAgentAuditLog } from '@/types';

export interface AgentSweepResult {
  timestamp: string;
  tasksExecuted: number;
  warningsDetected: number;
  actionsTaken: string[];
  logs: AIAgentAuditLog[];
}

export async function runAutonomousSweep(): Promise<AgentSweepResult> {
  const kitchens = getKitchens();
  const actionsTaken: string[] = [];
  const logs: AIAgentAuditLog[] = [];
  let warningsCount = 0;
  const now = new Date();

  // 1. Dynamic Visibility & Karma Ranking Engine
  for (const kitchen of kitchens) {
    const { metrics, breakdown } = computeKitchenRanking(kitchen, now);
    const prevScore = kitchen.ranking?.visibilityScore || 0;
    const scoreDiff = metrics.visibilityScore - prevScore;

    // Update kitchen with latest dynamic ranking
    updateKitchen(kitchen.id, {
      ranking: metrics,
      subscriptionStatus: metrics.isPaymentOverdue ? 'overdue' : kitchen.subscriptionStatus
    });

    if (metrics.isPaymentOverdue) {
      warningsCount++;
      const overdueLog: AIAgentAuditLog = {
        id: 'log-overdue-' + Date.now() + '-' + kitchen.id,
        timestamp: new Date().toISOString(),
        agentName: 'Subscription Guardian Agent',
        action: 'Visibility Demotion',
        targetId: kitchen.id,
        details: `Kitchen ${kitchen.name} ₹201 fee is ${metrics.daysOverdue} days overdue. Visibility score slashed to ${metrics.visibilityScore}/100. Moved down in search ranks.`,
        status: 'alert'
      };
      addAILog(overdueLog);
      logs.push(overdueLog);
      actionsTaken.push(`Demoted ${kitchen.name} in search rank due to ${metrics.daysOverdue} days overdue subscription.`);

      // Send Telegram alert to founder
      await sendTelegramMessage(`
⚠️ <b>SUBSCRIPTION OVERDUE DEMOTION</b>
━━━━━━━━━━━━━━━━━━━━
<b>Kitchen:</b> ${kitchen.name}
<b>Owner:</b> ${kitchen.ownerName} (${kitchen.phone})
<b>Days Overdue:</b> ${metrics.daysOverdue} days
<b>Action:</b> Demoted to bottom of customer discovery until ₹201 renewal.
`.trim());
    } else {
      actionsTaken.push(`Updated ${kitchen.name} Karma Score: ${metrics.visibilityScore}/100 (${metrics.rankTier})`);
    }
  }

  // 2. FSSAI License Auto-Auditor
  for (const kitchen of kitchens) {
    if (kitchen.fssaiStatus === 'pending') {
      const analysis = validateAndAnalyzeFSSAI(kitchen.fssaiNumber);
      const logItem: AIAgentAuditLog = {
        id: 'log-fssai-' + Date.now() + '-' + kitchen.id,
        timestamp: new Date().toISOString(),
        agentName: 'FSSAI Sentinel Agent',
        action: 'License Structural Verification',
        targetId: kitchen.id,
        details: `Audited ${kitchen.name} (FSSAI: ${kitchen.fssaiNumber}). State: ${analysis.stateName}, Year: ${analysis.registrationYear}. Recommendation: ${analysis.recommendation}`,
        status: analysis.isValidFormat ? 'info' : 'alert'
      };
      addAILog(logItem);
      logs.push(logItem);
      actionsTaken.push(`Audited ${kitchen.name} FSSAI license (${analysis.recommendation})`);
    }
  }

  // 3. Dynamic Daily Summary Agent
  const summaryLog: AIAgentAuditLog = {
    id: 'log-sweep-' + Date.now(),
    timestamp: new Date().toISOString(),
    agentName: 'Autonomous Platform Orchestrator',
    action: 'Daily Autonomous Optimization Complete',
    details: `Dynamically refreshed ${kitchens.length} Indian cloud kitchens. Re-indexed ranking tiers, updated due dates, and verified FSSAI integrity.`,
    status: 'success'
  };
  addAILog(summaryLog);
  logs.push(summaryLog);
  actionsTaken.push(`Daily algorithmic maintenance completed across all listed kitchens`);

  return {
    timestamp: new Date().toISOString(),
    tasksExecuted: 3,
    warningsDetected: warningsCount,
    actionsTaken,
    logs
  };
}
