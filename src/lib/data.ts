// iGetHouse Integrated Services - Sales Performance Dashboard Data Layer
// Q2 2026 (April – June 2026)

export type ProductLineId =
    | 'group-investment'
    | 'rent-to-own'
    | 'facility-management'
    | 'short-let'
    | 'lease'
    | 'co-shared'
    | 'property-documentation';

export interface ProductLine {
    id: ProductLineId;
    name: string;
    shortName: string;
    description: string;
    revenueModel: string;
    icon: string;
    color: string;
    tagClass: string;
}

export interface RevenueTarget {
    productLineId: ProductLineId;
    minDeals: number;
    minValuePerDeal: number;
    q2Target: number;
    q2Stretch: number;
    currentRevenue: number;
    currentDeals: number;
}

export interface MonthlyActivity {
    productLineId: ProductLineId;
    april: { prospects: number; closed: number; };
    may: { prospects: number; closed: number; };
    june: { prospects: number; closed: number; };
}

export interface KPI {
    id: string;
    metric: string;
    weeklyTarget: number;
    monthlyTarget: number;
    q2Target: number;
    currentWeekly: number;
    currentMonthly: number;
    currentQ2: number;
    unit: string;
}

export interface FunnelStage {
    stage: number;
    name: string;
    action: string;
    expectedVolume: number;
    conversionRate: number;
    currentVolume: number;
    color: string;
}

export interface CommissionRate {
    productLineId: ProductLineId;
    rate: number;
    rateLabel: string;
    exampleDealValue: number;
    commissionEarned: number;
}

export interface PipelineDeal {
    id: string;
    prospectName: string;
    productLineId: ProductLineId;
    stage: number;
    stageName: string;
    source: string;
    dateAdded: string;
    dealValue: number;
    heatScore: 'hot' | 'warm' | 'cold';
    lastContact: string;
    nextAction: string;
    notes: string;
    phone?: string;
    email?: string;
    company?: string;
    role?: string;
    
    // Original Lead Form specific fields
    buyerType?: string;
    goal?: string;
    budget?: string;
    propertyType?: string;
    location?: string;
    timeline?: string;
    additionalDetails?: string;
    remarks?: string;
    whatsapp?: string;
}

export interface Persona {
    productLineId: ProductLineId;
    name: string;
    age: number;
    income: string;
    bestChannel: string;
    oneSentencePitch: string;
}

export interface PerformanceAlert {
    id: string;
    type: 'success' | 'warning' | 'danger' | 'info';
    message: string;
    category: string;
}

export interface Activity {
    id: string;
    action: string;
    description: string;
    value: string;
    time: string;
    type: 'success' | 'warning' | 'info';
}

// ========================
// PRODUCT LINES
// ========================
export const productLines: ProductLine[] = [
    {
        id: 'group-investment',
        name: 'Group Investment',
        shortName: 'Group Inv.',
        description: 'Group of investors co-own a property for rental income and capital appreciation',
        revenueModel: '3% investment management charge on property value',
        icon: '🏛️',
        color: '#00d4aa',
        tagClass: 'tag-group-investment',
    },
    {
        id: 'rent-to-own',
        name: 'Rent to Own',
        shortName: 'Rent to Own',
        description: 'Buyer pays in monthly instalments over 5 to 15 years',
        revenueModel: 'Markup on sale price per unit (minimum ₦2,000,000 per unit)',
        icon: '🏠',
        color: '#3b82f6',
        tagClass: 'tag-rent-to-own',
    },
    {
        id: 'facility-management',
        name: 'Facility Management',
        shortName: 'Facility Mgmt',
        description: 'Day-to-day operational management of properties and estates',
        revenueModel: '₦60,000 to ₦100,000 per property per annum',
        icon: '🔧',
        color: '#7c3aed',
        tagClass: 'tag-facility-management',
    },
    {
        id: 'short-let',
        name: 'Short Let',
        shortName: 'Short Let',
        description: 'Short-term property rental on a per-night basis',
        revenueModel: '₦40,000 to ₦100,000 per night',
        icon: '🏨',
        color: '#f59e0b',
        tagClass: 'tag-short-let',
    },
    {
        id: 'lease',
        name: 'Lease',
        shortName: 'Lease',
        description: 'Long-term property lease agreements of 3 to 15 years',
        revenueModel: '₦3,000,000 to ₦10,000,000 per annum',
        icon: '📋',
        color: '#ec4899',
        tagClass: 'tag-lease',
    },
    {
        id: 'co-shared',
        name: 'Co-shared Office & Apartments',
        shortName: 'Co-shared',
        description: 'Shared office spaces or apartments let out per unit',
        revenueModel: '₦1,500,000 to ₦6,000,000 per unit in VI',
        icon: '🏢',
        color: '#14b8a6',
        tagClass: 'tag-co-shared',
    },
    {
        id: 'property-documentation',
        name: 'Property Documentation',
        shortName: 'Prop. Docs',
        description: 'Legal property documentation services',
        revenueModel: '₦250,000 to ₦3,000,000 per engagement',
        icon: '📄',
        color: '#a855f7',
        tagClass: 'tag-documentation',
    },
];

// ========================
// REVENUE TARGETS - Q2 2026
// ========================
export const revenueTargets: RevenueTarget[] = [
    { productLineId: 'group-investment', minDeals: 1, minValuePerDeal: 50000000, q2Target: 1500000, q2Stretch: 3000000, currentRevenue: 0, currentDeals: 0 },
    { productLineId: 'rent-to-own', minDeals: 5, minValuePerDeal: 2000000, q2Target: 10000000, q2Stretch: 20000000, currentRevenue: 0, currentDeals: 0 },
    { productLineId: 'facility-management', minDeals: 10, minValuePerDeal: 80000, q2Target: 800000, q2Stretch: 2000000, currentRevenue: 0, currentDeals: 0 },
    { productLineId: 'short-let', minDeals: 30, minValuePerDeal: 60000, q2Target: 1800000, q2Stretch: 3600000, currentRevenue: 0, currentDeals: 0 },
    { productLineId: 'lease', minDeals: 2, minValuePerDeal: 5000000, q2Target: 10000000, q2Stretch: 20000000, currentRevenue: 0, currentDeals: 0 },
    { productLineId: 'co-shared', minDeals: 4, minValuePerDeal: 2000000, q2Target: 8000000, q2Stretch: 16000000, currentRevenue: 0, currentDeals: 0 },
    { productLineId: 'property-documentation', minDeals: 6, minValuePerDeal: 500000, q2Target: 3000000, q2Stretch: 6000000, currentRevenue: 0, currentDeals: 0 },
];

// ========================
// WEEKLY KPIs
// ========================
export const weeklyKPIs: KPI[] = [
    { id: 'prospects', metric: 'New prospects identified & contacted', weeklyTarget: 25, monthlyTarget: 108, q2Target: 325, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'qualified', metric: 'Qualified leads (confirmed interest)', weeklyTarget: 15, monthlyTarget: 65, q2Target: 200, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'proposals', metric: 'Proposals / presentations delivered', weeklyTarget: 8, monthlyTarget: 33, q2Target: 100, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'followups', metric: 'Follow-up calls / messages sent', weeklyTarget: 20, monthlyTarget: 86, q2Target: 260, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'closed', metric: 'Deals closed', weeklyTarget: 4, monthlyTarget: 19, q2Target: 58, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'revenue', metric: 'Revenue generated (confirmed)', weeklyTarget: 1170000, monthlyTarget: 11700000, q2Target: 35100000, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '₦' },
    { id: 'referrals', metric: 'Referrals received', weeklyTarget: 2, monthlyTarget: 8, q2Target: 25, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'whatsapp', metric: 'WhatsApp leads contacted', weeklyTarget: 30, monthlyTarget: 130, q2Target: 390, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'events', metric: 'Network events attended', weeklyTarget: 1, monthlyTarget: 4, q2Target: 13, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
    { id: 'testimonials', metric: 'Testimonials / case studies collected', weeklyTarget: 0, monthlyTarget: 2, q2Target: 6, currentWeekly: 0, currentMonthly: 0, currentQ2: 0, unit: '' },
];

// ========================
// SALES FUNNEL
// ========================
export const funnelStages: FunnelStage[] = [
    { stage: 1, name: 'Lead Identification', action: 'Identify via cold call, email, referral, social media', expectedVolume: 325, conversionRate: 100, currentVolume: 0, color: '#00d4aa' },
    { stage: 2, name: 'Qualification', action: 'Confirm budget, intent, and timeline', expectedVolume: 200, conversionRate: 60, currentVolume: 0, color: '#3b82f6' },
    { stage: 3, name: 'Presentation / Proposal', action: 'Deliver product presentation or formal proposal', expectedVolume: 100, conversionRate: 50, currentVolume: 0, color: '#7c3aed' },
    { stage: 4, name: 'Negotiation / Follow Up', action: 'Handle objections, follow up every 48 hours', expectedVolume: 60, conversionRate: 60, currentVolume: 0, color: '#f59e0b' },
    { stage: 5, name: 'Close & Onboard', action: 'Secure signed agreement or payment', expectedVolume: 58, conversionRate: 40, currentVolume: 0, color: '#22c55e' },
];

// ========================
// COMMISSION RATES
// ========================
export const commissionRates: CommissionRate[] = [
    { productLineId: 'group-investment', rate: 5, rateLabel: '5% of iGetHouse fee', exampleDealValue: 1500000, commissionEarned: 75000 },
    { productLineId: 'rent-to-own', rate: 5, rateLabel: '5% of markup', exampleDealValue: 2000000, commissionEarned: 100000 },
    { productLineId: 'facility-management', rate: 10, rateLabel: '10% of contract value', exampleDealValue: 80000, commissionEarned: 8000 },
    { productLineId: 'short-let', rate: 5, rateLabel: '5% of booking revenue', exampleDealValue: 60000, commissionEarned: 3000 },
    { productLineId: 'lease', rate: 5, rateLabel: '5% of annual lease value', exampleDealValue: 5000000, commissionEarned: 250000 },
    { productLineId: 'co-shared', rate: 5, rateLabel: '5% of unit value', exampleDealValue: 2000000, commissionEarned: 100000 },
    { productLineId: 'property-documentation', rate: 8, rateLabel: '8% of engagement fee', exampleDealValue: 500000, commissionEarned: 40000 },
];

// ========================
// PIPELINE DEALS (sample data)
// ========================
export const pipelineDeals: PipelineDeal[] = [];

// ========================
// PERSONAS
// ========================
export const personas: Persona[] = [
    { productLineId: 'group-investment', name: 'Collective Adaeze', age: 38, income: '₦450K–₦800K', bestChannel: 'LinkedIn, Webinar', oneSentencePitch: 'Own a share of a ₦50M property for ₦2.5M and earn passive rental income every quarter.' },
    {
        productLineId: 'rent-to-own', name: 'Homeseeker Emeka', age: 34, income: '₦200K–₦450K', bestChannel: 'WhatsApp, Church', oneSentencePitch: 'Stop paying your landlord\'s mortgage. Pay the same monthly amount and own your home in 15 years.'
    },
    { productLineId: 'facility-management', name: 'Absentee Landlord Folake', age: 52, income: '£3.5K–£5K', bestChannel: 'Diaspora WhatsApp', oneSentencePitch: 'We manage your Lagos property, collect your rent, and send you a report on the 1st of every month.' },
    { productLineId: 'short-let', name: 'Corporate Traveller Chidi', age: 41, income: '₦800K–₦1.5M', bestChannel: 'Instagram, Corp. HR', oneSentencePitch: 'A verified Lagos apartment from ₦40,000 per night – home-like comfort, zero hotel hassle.' },
    { productLineId: 'lease', name: 'Corporate Manager Tunde', age: 47, income: '₦1.5M–₦3M', bestChannel: 'LinkedIn, Lawyers', oneSentencePitch: 'We find, verify, and hand over a clean-title commercial property on a 3–15 year lease in 30 days.' },
    { productLineId: 'co-shared', name: 'Startup Founder Kemi', age: 29, income: '₦120K–₦350K', bestChannel: 'Twitter/X, Events', oneSentencePitch: 'Professional VI address, fast WiFi, and a community of founders for ₦41,667 per month.' },
    { productLineId: 'property-documentation', name: 'Anxious Buyer Biodun', age: 44, income: '₦600K–₦1M', bestChannel: 'Google, Agent Ref.', oneSentencePitch: 'We protect your property with full legal documentation in 30–90 days with weekly updates.' },
];

// ========================
// PERFORMANCE ALERTS
// ========================
export const performanceAlerts: PerformanceAlert[] = [
    { id: 'a1', type: 'warning', message: 'The Q2 system has been reset. No revenue recorded yet.', category: 'Revenue' },
    { id: 'a2', type: 'info', message: 'All product lines are currently awaiting the first deals of Q2.', category: 'Product Line' },
    { id: 'a3', type: 'info', message: 'Awaiting new leads to populate the identification stage.', category: 'KPI' },
];

// ========================
// MONTHLY REVENUE TREND DATA
// ========================
export const monthlyRevenueTrend = [
    { week: 'Apr W1', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Apr W2', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Apr W3', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Apr W4', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'May W1', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'May W2', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'May W3', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'May W4', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Jun W1', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Jun W2', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Jun W3', actual: 0, target: 2925000, cumulative: 0 },
    { week: 'Jun W4', actual: 0, target: 2925000, cumulative: 0 },
];

// ========================
// RECENT ACTIVITIES
// ========================
export const recentActivities: Activity[] = [];

// ========================
// HELPER FUNCTIONS
// ========================
export function formatCurrency(amount: number): string {
    if (amount >= 1000000) {
        return `₦${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
        return `₦${(amount / 1000).toFixed(0)}K`;
    }
    return `₦${amount.toLocaleString()}`;
}

export function formatCurrencyFull(amount: number): string {
    return `₦${amount.toLocaleString()}`;
}

export function getProductLine(id: ProductLineId): ProductLine {
    return productLines.find(p => p.id === id)!;
}

export function getStatusBadge(percentage: number): { label: string; className: string } {
    if (percentage >= 80) return { label: 'On Track', className: 'badge-on-track' };
    if (percentage >= 50) return { label: 'At Risk', className: 'badge-at-risk' };
    return { label: 'Behind', className: 'badge-behind' };
}

export function getKPIStatus(current: number, target: number): 'green' | 'yellow' | 'red' {
    const ratio = current / target;
    if (ratio >= 0.9) return 'green';
    if (ratio >= 0.6) return 'yellow';
    return 'red';
}

export function getDealsByStage(stage: number): PipelineDeal[] {
    return pipelineDeals.filter(d => d.stage === stage);
}

export function calculateTotalRevenue(): number {
    return revenueTargets.reduce((sum, rt) => sum + rt.currentRevenue, 0);
}

export function calculateTotalDeals(): number {
    return revenueTargets.reduce((sum, rt) => sum + rt.currentDeals, 0);
}

export function calculatePipelineValue(): number {
    return pipelineDeals
        .filter(d => d.stage < 5)
        .reduce((sum, d) => sum + d.dealValue, 0);
}

export function calculateConversionRate(): number {
    const totalProspects = funnelStages[0].currentVolume;
    const totalClosed = funnelStages[4].currentVolume;
    return totalProspects > 0 ? (totalClosed / totalProspects) * 100 : 0;
}

export function calculateTotalCommission(): number {
    let total = 0;
    for (const rt of revenueTargets) {
        const cr = commissionRates.find(c => c.productLineId === rt.productLineId);
        if (cr) {
            total += rt.currentRevenue * (cr.rate / 100);
        }
    }
    return total;
}

// ========================
// Q2 SCORECARD SUMMARY
// ========================
export const scorecardSummary = {
    totalRevenueTarget: 35100000,
    totalRevenueStretch: 70600000,
    totalProspectsTarget: 325,
    totalProspectsStretch: 500,
    totalQualifiedTarget: 200,
    totalQualifiedStretch: 300,
    totalPresentationsTarget: 100,
    totalPresentationsStretch: 150,
    totalDealsTarget: 58,
    totalDealsStretch: 100,
    conversionRateTarget: 18,
    conversionRateStretch: 20,
    referralsTarget: 25,
    referralsStretch: 40,
    weeklyReportsTarget: 13,
    commissionEstMin: 2100000,
    commissionEstStretch: 4700000, // 4200000 + 500000 bonus
    stretchBonus: 500000,
};
