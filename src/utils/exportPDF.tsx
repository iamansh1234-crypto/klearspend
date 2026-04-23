import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import { Transaction } from '@/types';

// Register fonts if needed
Font.register({
  family: 'Helvetica',
  src: 'Helvetica',
});

interface PDFData {
  userName: string;
  month: string;
  totalSpend: number;
  categoryBreakdown: Record<string, number>;
  transactions: Transaction[];
  healthScore: number;
}

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: '#0C63E4',
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0C63E4',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 5,
  },
  statsGrid: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 15,
  },
  statBox: {
    flex: 1,
    marginRight: 15,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0C63E4',
  },
  categoryGrid: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryItem: {
    width: '50%',
    paddingRight: 10,
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 12,
    color: '#333',
  },
  categoryAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0C63E4',
  },
  transactionTable: {
    display: 'flex',
    flexDirection: 'column',
  },
  tableHeader: {
    display: 'flex',
    flexDirection: 'row',
    backgroundColor: '#0C63E4',
    color: '#fff',
    padding: 10,
    marginBottom: 5,
  },
  tableRow: {
    display: 'flex',
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    padding: 8,
  },
  tableCol: {
    flex: 1,
    fontSize: 11,
  },
  footer: {
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    textAlign: 'center',
  },
  footerText: {
    fontSize: 10,
    color: '#999',
    marginBottom: 5,
  },
});

export const SpendDNAPDF = ({ 
  userName, 
  month, 
  totalSpend, 
  categoryBreakdown, 
  transactions,
  healthScore 
}: PDFData) => {
  // Ensure transactions is always an array
  const txnArray = Array.isArray(transactions) ? transactions : [];
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>SPEND DNA</Text>
        <Text style={styles.subtitle}>Your Personal Finance Report</Text>
        <Text style={styles.subtitle}>
          {userName} • {month}
        </Text>
      </View>

      {/* Summary Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monthly Summary</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total Spend</Text>
            <Text style={styles.statValue}>₹{totalSpend.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Health Score</Text>
            <Text style={styles.statValue}>{healthScore}/100</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Transactions</Text>
            <Text style={styles.statValue}>{txnArray.length}</Text>
          </View>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Spending by Category</Text>
        <View style={styles.categoryGrid}>
          {Object.entries(categoryBreakdown).map(([category, amount]) => (
            <View key={category} style={styles.categoryItem}>
              <Text style={styles.categoryName}>{category}</Text>
              <Text style={styles.categoryAmount}>
                ₹{(amount as number).toLocaleString('en-IN')}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Transactions Table */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <View style={styles.transactionTable}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCol}>Date</Text>
            <Text style={styles.tableCol}>Title</Text>
            <Text style={styles.tableCol}>Category</Text>
            <Text style={styles.tableCol}>Amount</Text>
          </View>
          {txnArray.slice(0, 20).map((txn, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text style={styles.tableCol}>
                {new Date(txn.date).toLocaleDateString('en-IN')}
              </Text>
              <Text style={styles.tableCol}>{txn.title.substring(0, 15)}</Text>
              <Text style={styles.tableCol}>{txn.category}</Text>
              <Text style={styles.tableCol}>₹{txn.amount}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © 2024 KLEAR SPEND • Financial Clarity, Simplified
        </Text>
        <Text style={styles.footerText}>
          This report is for your personal financial tracking.
        </Text>
      </View>
    </Page>
  </Document>
  );
};

export function generatePDFBlob(pdfComponent: React.ReactElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // This will be handled by @react-pdf/renderer
    // For now, we'll use a placeholder
    resolve(new Blob(['PDF generation handled on client'], { type: 'application/pdf' }));
  });
}
