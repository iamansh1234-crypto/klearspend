import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import Alert from '@/models/Alert';
import { authOptions } from '@/lib/auth';
import {
  detectIncomeTransactions,
  calculateBaselineMetrics,
  detectAnomalies,
  detectThresholdBreaches,
  analyzeTrends,
  detectMonthlyIncomeSpike,
} from '@/lib/insights-engine';
import {
  generateAlertExplanation,
  generateEducationalNudge,
} from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const alerts: any[] = [];

    // ===========================================
    // PHASE 1: DETERMINISTIC LOGIC
    // ===========================================

    // Rule 1: Income Detection
    const incomeTransactions = await detectIncomeTransactions(session.user.id, 90);
    const monthlyIncomeSpike = await detectMonthlyIncomeSpike(session.user.id);

    if (monthlyIncomeSpike.hasSpike) {
      const explanation = await generateAlertExplanation({
        type: 'income_drop',
        category: 'Income',
        currentValue: monthlyIncomeSpike.thisMonth,
        baseline: monthlyIncomeSpike.lastMonth,
        variance: monthlyIncomeSpike.variance,
      });

      const alert = new Alert({
        userId: session.user.id,
        title: `Income Increase Detected (+${monthlyIncomeSpike.variance.toFixed(1)}%)`,
        description: explanation,
        type: 'income_drop',
        severity: 'low',
        metric: {
          name: 'Monthly Income',
          value: monthlyIncomeSpike.thisMonth,
          baseline: monthlyIncomeSpike.lastMonth,
          variance: monthlyIncomeSpike.variance,
        },
        reason: 'Monthly income is 20% higher than last month',
        triggerDate: new Date(),
      });

      await alert.save();
      alerts.push(alert);
    }

    // Rule 2: Threshold-based alerts
    const breaches = await detectThresholdBreaches(session.user.id);

    for (const breach of breaches) {
      const explanation = await generateAlertExplanation({
        type: 'spending_spike',
        category: breach.category,
        currentValue: breach.current,
        baseline: breach.threshold,
        variance: breach.variance,
      });

      const nudge = await generateEducationalNudge({
        category: breach.category,
        insight: `${breach.category} spending exceeded threshold by ₹${Math.round(breach.exceeded)}`,
        frequency: 30,
      });

      const alert = new Alert({
        userId: session.user.id,
        title: `${breach.category} Spending Alert (+₹${Math.round(breach.exceeded)})`,
        description: explanation,
        type: 'spending_spike',
        severity: breach.variance > 50 ? 'high' : breach.variance > 25 ? 'medium' : 'low',
        metric: {
          name: breach.category,
          value: breach.current,
          baseline: breach.threshold,
          variance: breach.variance,
        },
        reason: `${breach.category} spending exceeded threshold of ₹${Math.round(breach.threshold)}`,
        recommendation: nudge,
        triggerDate: new Date(),
      });

      await alert.save();
      alerts.push(alert);
    }

    // ===========================================
    // PHASE 2: ML/AI LAYER - ANOMALY DETECTION
    // ===========================================

    const anomalies = await detectAnomalies(session.user.id, 90, 2);

    for (const anomaly of anomalies) {
      const explanation = await generateAlertExplanation({
        type: 'anomaly',
        category: anomaly.category,
        currentValue: anomaly.currentValue,
        baseline: anomaly.baseline,
        variance: anomaly.variance,
      });

      const nudge = await generateEducationalNudge({
        category: anomaly.category,
        insight: `Unusual ${anomaly.category} spending pattern detected (Z-score: ${anomaly.zScore.toFixed(2)})`,
        frequency: 20,
      });

      const alert = new Alert({
        userId: session.user.id,
        title: `Unusual ${anomaly.category} Pattern (₹${Math.round(anomaly.currentValue)})`,
        description: explanation,
        type: 'anomaly',
        severity: Math.abs(anomaly.zScore) > 3 ? 'high' : 'medium',
        metric: {
          name: anomaly.category,
          value: anomaly.currentValue,
          baseline: anomaly.baseline,
          variance: anomaly.variance,
        },
        reason: `Z-score: ${anomaly.zScore.toFixed(2)} (anomaly threshold: ±2)`,
        recommendation: nudge,
        triggerDate: new Date(),
      });

      await alert.save();
      alerts.push(alert);
    }

    // ===========================================
    // TREND ANALYSIS
    // ===========================================

    const categories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities'];
    const trends = [];

    for (const category of categories) {
      const trend = await analyzeTrends(session.user.id, category, 3);

      if (Math.abs(trend.trendPercent) > 25) {
        // Significant trend
        const trendType = trend.trendPercent > 0 ? 'increasing' : 'decreasing';
        const nudge = await generateEducationalNudge({
          category,
          insight: `Your ${category} spending is ${trendType} by ${Math.abs(trend.trendPercent).toFixed(1)}% over 3 months`,
          frequency: 40,
        });

        const alert = new Alert({
          userId: session.user.id,
          title: `${category} Spending Trend (${trendType.charAt(0).toUpperCase() + trendType.slice(1)})`,
          description: `Your ${category} spending shows a ${trendType} trend over the last 3 months.`,
          type: 'educational',
          severity: 'low',
          metric: {
            name: category,
            value: trend.data[trend.data.length - 1].amount,
            baseline: trend.data[0].amount,
            variance: trend.trendPercent,
          },
          reason: `3-month trend analysis: ${trend.trendPercent > 0 ? '+' : ''}${trend.trendPercent.toFixed(1)}%`,
          recommendation: nudge,
          triggerDate: new Date(),
        });

        await alert.save();
        alerts.push(alert);
      }

      trends.push({
        category,
        ...trend,
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: `${alerts.length} insights generated`,
        alerts,
        summary: {
          incomeTransactionsDetected: incomeTransactions.length,
          thresholdBreaches: breaches.length,
          anomaliesDetected: anomalies.length,
          totalAlertsGenerated: alerts.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    const query: any = { userId: session.user.id };
    if (unreadOnly) query.isRead = false;

    const alerts = await Alert.find(query)
      .sort({ triggerDate: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ alerts }, { status: 200 });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}
