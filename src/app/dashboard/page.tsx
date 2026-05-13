'use client';

import React from 'react';
import TopBar from '@/components/TopBar';
import KPICard from '@/components/KPICard';
import RevenueByProductChart from '@/components/RevenueByProductChart';
import SalesFunnel from '@/components/SalesFunnel';
import RevenueTrendChart from '@/components/RevenueTrendChart';
import ActivityFeed from '@/components/ActivityFeed';
import PerformanceAlerts from '@/components/PerformanceAlerts';
import {
    formatCurrency,
    scorecardSummary,
} from '@/lib/data';
import { DollarSign, Target, TrendingUp, Percent } from 'lucide-react';
import { useDeals } from '@/lib/deals-context';

export default function DashboardPage() {
    const { deals } = useDeals();

    const totalRevenue = deals.filter(d => d.stage === 5).reduce((sum, d) => sum + (Number(d.dealValue) || 0), 0);
    const totalDeals = deals.filter(d => d.stage === 5).length;
    const pipelineValue = deals.filter(d => d.stage < 5).reduce((sum, d) => sum + (Number(d.dealValue) || 0), 0);
    const totalProspects = deals.length;
    const conversionRate = totalProspects > 0 ? (totalDeals / totalProspects) * 100 : 0;

    return (
        <div>
            <TopBar
                title="iGetHouse Sales Performance"
                subtitle="Integrated Services | Business Development Manager Performance Dashboard"
            />

            {/* KPI Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 16,
                marginBottom: 24,
            }}>
                <KPICard
                    title="Total Revenue"
                    value={formatCurrency(totalRevenue)}
                    target={formatCurrency(scorecardSummary.totalRevenueTarget)}
                    percentage={Math.round((totalRevenue / scorecardSummary.totalRevenueTarget) * 100)}
                    color="teal"
                    delay={1}
                    icon={<DollarSign size={14} />}
                />
                <KPICard
                    title="Deals Closed"
                    value={`${totalDeals}`}
                    target={`${scorecardSummary.totalDealsTarget} deals`}
                    percentage={Math.round((totalDeals / scorecardSummary.totalDealsTarget) * 100)}
                    color="purple"
                    delay={2}
                    icon={<Target size={14} />}
                />
                <KPICard
                    title="Active Pipeline"
                    value={formatCurrency(pipelineValue)}
                    subtitle="Value of deals in progress"
                    percentage={Math.min(100, Math.round((pipelineValue / scorecardSummary.totalRevenueTarget) * 100))}
                    color="blue"
                    delay={3}
                    icon={<TrendingUp size={14} />}
                />
                <KPICard
                    title="Conversion Rate"
                    value={`${conversionRate.toFixed(1)}%`}
                    target={`${scorecardSummary.conversionRateTarget}%`}
                    percentage={Math.round((conversionRate / scorecardSummary.conversionRateTarget) * 100)}
                    color="orange"
                    delay={4}
                    icon={<Percent size={14} />}
                />
            </div>

            {/* Revenue + Funnel */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                marginBottom: 24,
            }}>
                <RevenueByProductChart />
                <SalesFunnel />
            </div>

            {/* Trend + Activity */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                marginBottom: 24,
            }}>
                <RevenueTrendChart />
                <ActivityFeed />
            </div>

            {/* Performance Alerts */}
            <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
                    Performance Alerts
                </h3>
                <PerformanceAlerts />
            </div>
        </div>
    );
}
