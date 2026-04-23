'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface Alert {
  _id: string;
  title: string;
  description: string;
  type: 'income_drop' | 'spending_spike' | 'anomaly' | 'milestone' | 'educational';
  severity: 'low' | 'medium' | 'high';
  metric: {
    name: string;
    value: number;
    baseline: number;
    variance: number;
  };
  recommendation?: string;
  triggerDate: string;
  isRead: boolean;
  reason: string;
}

interface InsightsPanelProps {
  onGenerateInsights?: () => void;
}

export default function InsightsPanel({ onGenerateInsights }: InsightsPanelProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/insights/generate?limit=10');
      const data = await response.json();
      setAlerts(data.alerts || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInsights = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/insights/generate', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        await fetchAlerts();
        alert(`✅ ${data.summary.totalAlertsGenerated} insights generated!`);
      }
    } catch (error) {
      console.error('Error generating insights:', error);
      alert('❌ Failed to generate insights');
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkAsRead = async (alertId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/insights/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });

      if (response.ok) {
        setAlerts(alerts.map((a) => (a._id === alertId ? { ...a, isRead: true } : a)));
      }
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const handleDeleteAlert = async (alertId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this alert?')) return;

    try {
      const response = await fetch(`/api/insights/${alertId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setAlerts(alerts.filter((a) => a._id !== alertId));
      }
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-400/30',
          text: 'text-red-300',
          badge: 'bg-red-500/20 text-red-300 border border-red-400/30',
          icon: '🔴',
        };
      case 'medium':
        return {
          bg: 'bg-amber-500/10',
          border: 'border-amber-400/30',
          text: 'text-amber-300',
          badge: 'bg-amber-500/20 text-amber-300 border border-amber-400/30',
          icon: '🟠',
        };
      case 'low':
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-400/30',
          text: 'text-blue-300',
          badge: 'bg-blue-500/20 text-blue-300 border border-blue-400/30',
          icon: '🔵',
        };
      default:
        return {
          bg: 'bg-gray-500/10',
          border: 'border-gray-400/30',
          text: 'text-gray-300',
          badge: 'bg-gray-500/20 text-gray-300 border border-gray-400/30',
          icon: '⚪',
        };
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'income_drop':
        return '💰';
      case 'spending_spike':
        return '📈';
      case 'anomaly':
        return '⚡';
      case 'milestone':
        return '🎯';
      case 'educational':
        return '💡';
      default:
        return '📊';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'income_drop':
        return 'Income';
      case 'spending_spike':
        return 'Spending';
      case 'anomaly':
        return 'Pattern';
      case 'milestone':
        return 'Milestone';
      case 'educational':
        return 'Learning';
      default:
        return 'Alert';
    }
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 xs:py-12 sm:py-16">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-blue-400/30 border-t-blue-400 animate-spin mx-auto mb-3"></div>
          <p className="text-gray-400 text-xs xs:text-sm">Loading insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 xs:space-y-6 sm:space-y-6">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-4 xs:gap-6"
      >
        <div className="flex-1">
          <div className="flex flex-col xs:flex-row items-start xs:items-center gap-2 xs:gap-3 mb-2">
            <h2 className="text-xl xs:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Intelligence & Insights
            </h2>
            {unreadCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 xs:w-6 xs:h-6 text-xs font-bold text-white bg-gradient-to-r from-red-500 to-pink-500 rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </div>
          <p className="text-xs xs:text-sm text-gray-400">AI-powered financial analysis with no financial advice</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerateInsights}
          disabled={generating}
          className="px-4 xs:px-6 py-2 xs:py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg xs:rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm xs:text-base w-full xs:w-auto"
        >
          <span>{generating ? '⏳' : '🔍'}</span>
          {generating ? 'Analyzing...' : 'Generate Insights'}
        </motion.button>
      </motion.div>

      {/* Main Content */}
      {alerts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-lg xs:rounded-2xl bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-blue-500/10 border border-blue-400/30 p-6 xs:p-8 sm:p-10"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-400/10 rounded-full blur-3xl"></div>
          <div className="relative text-center">
            <div className="text-4xl xs:text-5xl sm:text-6xl mb-3 xs:mb-4">📊</div>
            <h3 className="text-lg xs:text-xl font-bold text-white mb-2">No Insights Yet</h3>
            <p className="text-gray-400 text-xs xs:text-sm mb-4 xs:mb-6 max-w-md mx-auto">
              Click "Generate Insights" to analyze your spending patterns and discover personalized financial insights.
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGenerateInsights}
              disabled={generating}
              className="px-4 xs:px-6 py-2 xs:py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg xs:rounded-xl hover:shadow-lg transition-all inline-flex items-center justify-center gap-2 text-sm xs:text-base"
            >
              <span>{generating ? '⏳' : '🚀'}</span>
              {generating ? 'Analyzing...' : 'Start Analysis'}
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-3 xs:gap-4 sm:gap-4">
          {alerts.map((alert, idx) => {
            const colors = getSeverityColor(alert.severity);
            return (
              <motion.div
                key={alert._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() =>
                  setExpandedAlert(expandedAlert === alert._id ? null : alert._id)
                }
                className={`group relative cursor-pointer overflow-hidden rounded-lg xs:rounded-xl border transition-all duration-300 ${colors.border} ${colors.bg} hover:shadow-lg hover:scale-102 p-3 xs:p-4 sm:p-5`}
              >
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>

                <div className="relative flex flex-col xs:flex-row xs:items-start xs:justify-between gap-3 xs:gap-4">
                  {/* Icon and Content */}
                  <div className="flex items-start gap-2 xs:gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 text-2xl xs:text-3xl">{getTypeIcon(alert.type)}</div>

                    <div className="flex-1 min-w-0">
                      {/* Title and Badge Row */}
                      <div className="flex flex-wrap items-center gap-1.5 xs:gap-2 mb-2">
                        <h3 className={`font-bold text-sm xs:text-base sm:text-lg ${colors.text} leading-tight`}>
                          {alert.title}
                        </h3>
                        <span
                          className={`text-xs font-semibold px-2 xs:px-2.5 py-0.5 xs:py-1 rounded-lg ${colors.badge} flex-shrink-0`}
                        >
                          {getTypeLabel(alert.type)}
                        </span>
                        {!alert.isRead && (
                          <div className="w-2 xs:w-2.5 h-2 xs:h-2.5 bg-blue-400 rounded-full flex-shrink-0 animate-pulse"></div>
                        )}
                      </div>

                      {/* Description */}
                      <p className={`text-xs xs:text-sm ${colors.text} opacity-90 mb-2 xs:mb-3 line-clamp-2`}>
                        {alert.description}
                      </p>

                      {/* Metrics Summary */}
                      <div className="flex flex-col xs:flex-row xs:flex-wrap items-start xs:items-center gap-2 xs:gap-3 text-xs">
                        <div className={`${colors.badge} px-2 xs:px-3 py-1 xs:py-1.5 rounded-lg font-medium`}>
                          Current: ₹{Math.round(alert.metric.value).toLocaleString('en-IN')}
                        </div>
                        <div className="text-gray-400 font-medium text-xs xs:text-sm">
                          vs Baseline: ₹{Math.round(alert.metric.baseline).toLocaleString('en-IN')}
                        </div>
                        <div
                          className={`font-bold px-2 xs:px-3 py-1 xs:py-1.5 rounded-lg ${
                            alert.metric.variance > 0
                              ? 'bg-red-500/20 text-red-300 border border-red-400/30'
                              : 'bg-green-500/20 text-green-300 border border-green-400/30'
                          }`}
                        >
                          {alert.metric.variance > 0 ? '↑ +' : '↓ '}
                          {Math.abs(alert.metric.variance).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Severity Icon and Actions */}
                  <div className="flex flex-row xs:flex-col items-center gap-2 flex-shrink-0">
                    <span className="text-xl xs:text-2xl">{colors.icon}</span>
                    <div className="hidden group-hover:flex gap-1">
                      {!alert.isRead && (
                        <button
                          onClick={(e) => handleMarkAsRead(alert._id, e)}
                          title="Mark as read"
                          className="p-1.5 xs:p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-sm"
                        >
                          ✓
                        </button>
                      )}
                      <button
                        onClick={(e) => handleDeleteAlert(alert._id, e)}
                        title="Delete"
                        className="p-1.5 xs:p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedAlert === alert._id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 xs:mt-4 sm:mt-5 pt-3 xs:pt-4 sm:pt-5 border-t border-inherit space-y-3 xs:space-y-4"
                  >
                    {/* Why Section */}
                    <div className="bg-white/5 rounded-lg p-3 xs:p-4">
                      <p className="text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
                        📋 Why This Alert?
                      </p>
                      <p className="text-xs xs:text-sm text-gray-400 leading-relaxed">{alert.reason}</p>
                    </div>

                    {/* Insight Section */}
                    {alert.recommendation && (
                      <div className="bg-white/5 rounded-lg p-3 xs:p-4">
                        <p className="text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">
                          💡 Insight
                        </p>
                        <p className="text-xs xs:text-sm text-gray-400 leading-relaxed italic">
                          {alert.recommendation}
                        </p>
                      </div>
                    )}

                    {/* Timestamp */}
                    <p className="text-xs text-gray-500 text-right">
                      {new Date(alert.triggerDate).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Info Footer */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-lg xs:rounded-xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-400/30 p-3 xs:p-4 sm:p-6"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-400/5 rounded-full blur-2xl"></div>
        <div className="relative flex items-start gap-2 xs:gap-3">
          <span className="text-lg xs:text-xl mt-0.5 flex-shrink-0">ℹ️</span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-purple-300 mb-1 uppercase">HOW IT WORKS</p>
            <p className="text-xs xs:text-sm text-purple-200/80 leading-relaxed">
              We analyze your transactions using deterministic rules, ML-based anomaly detection, and AI insights—all
              without financial advice. Just clarity about your money.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
