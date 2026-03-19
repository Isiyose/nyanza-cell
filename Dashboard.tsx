import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Users, Home, CheckSquare, HeartPulse, TrendingUp, TrendingDown, Building2, Download, HelpCircle, Info, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function Dashboard() {
  const { t } = useLanguage();
  const { selectedVillage, setSelectedVillage } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    isibos: 0,
    umugandaAvg: 0,
    insuredPct: 0,
    adults: 0,
    children: 0,
    totalChildren: 0,
    married: 0,
    separated: 0
  });

  const [chartData, setChartData] = useState({
    growth: { labels: [], data: [] },
    demographics: { labels: ['0-17', '18-35', '36-50', '51+'], data: [0, 0, 0, 0] },
    housing: { homeowner: 0, tenant: 0 },
    insurance: { mutuelle: 0, rssb: 0, mmi: 0, private: 0, none: 0 }
  });

  const [activeCitizens, setActiveCitizens] = useState<any[]>([]);

  useEffect(() => {
    let isibosCount = 0;
    const unsubIsibos = onSnapshot(
      query(collection(db, 'isibos'), where('village', '==', selectedVillage)),
      (snapshot) => {
        isibosCount = snapshot.docs.length;
        setStats(prev => ({ ...prev, isibos: isibosCount }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'isibos');
      }
    );

    const unsubCitizens = onSnapshot(
      query(collection(db, 'citizens'), where('village', '==', selectedVillage)),
      (snapshot) => {
        const citizens = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      
      // Filter active citizens
      const active = citizens.filter((c: any) => 
        (c.residency === 'Still in Cell' || !c.residency) && 
        (c.approvalStatus === 'approved' || !c.approvalStatus) &&
        !c.isArchived
      );
      setActiveCitizens(active);

      const total = active.length;
      
      let adults = 0, children = 0, married = 0, separated = 0;
      let totalChildrenInArray = 0;
      let homeowner = 0, tenant = 0;
      let insMutuelle = 0, insRssb = 0, insMmi = 0, insPrivate = 0, insNone = 0;
      let ageGroups = [0, 0, 0, 0]; // 0-17, 18-35, 36-50, 51+

      // Growth Data Calculation (Last 6 months)
      const monthlyGroups: Record<string, number> = {};

      active.forEach((c: any) => {
        // Count children in array
        if (c.children) totalChildrenInArray += c.children.length;

        // Demographics
        let age = 0;
        if (c.dob) {
          const dob = new Date(c.dob);
          const ageDifMs = Date.now() - dob.getTime();
          const ageDate = new Date(ageDifMs);
          age = Math.abs(ageDate.getUTCFullYear() - 1970);
        }
        
        if (age >= 18) adults++; else children++;
        
        if (age < 18) ageGroups[0]++;
        else if (age <= 35) ageGroups[1]++;
        else if (age <= 50) ageGroups[2]++;
        else ageGroups[3]++;

        if (c.marital === 'Married') married++;
        else if (c.marital === 'Divorced' || c.marital === 'Widowed') separated++;

        // Housing
        if (c.housingType === 'Homeowner') homeowner++;
        else if (c.housingType === 'Tenant') tenant++;

        // Insurance
        const ins = c.insurance || 'None';
        if (ins === 'Mutuelle de Santé') insMutuelle++;
        else if (ins === 'RSSB / RAMA') insRssb++;
        else if (ins === 'MMI') insMmi++;
        else if (ins === 'Private Insurance') insPrivate++;
        else insNone++;

        // Growth
        if (c.registeredAt) {
          const d = new Date(c.registeredAt);
          const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          monthlyGroups[k] = (monthlyGroups[k] || 0) + 1;
        }
      });

      const sortedKeys = Object.keys(monthlyGroups).sort();
      const chartLabelsAll: string[] = [];
      const chartBarsAll: number[] = [];
      
      sortedKeys.forEach(k => {
        const [yy, mm] = k.split('-');
        const dateObj = new Date(parseInt(yy), parseInt(mm) - 1, 1);
        const monthName = dateObj.toLocaleString('default', { month: 'short' });
        chartLabelsAll.push(monthName);
        chartBarsAll.push(monthlyGroups[k]);
      });

      const labelsGrowth = chartLabelsAll.slice(-6);
      const dataBars = chartBarsAll.slice(-6);

      const insuredTotal = insMutuelle + insRssb + insMmi + insPrivate;
      const insuredPct = total > 0 ? Math.round((insuredTotal / total) * 100) : 0;

      // Mock Umuganda Avg for now
      const umugandaAvg = total > 0 ? 85 : 0;

      setStats({
        total,
        isibos: isibosCount,
        umugandaAvg,
        insuredPct,
        adults,
        children,
        totalChildren: totalChildrenInArray,
        married,
        separated
      });

      setChartData({
        growth: { labels: labelsGrowth.length ? labelsGrowth : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], data: dataBars.length ? dataBars : [12, 19, 15, 25, 32, 45] },
        demographics: { labels: ['0-17', '18-35', '36-50', '51+'], data: ageGroups },
        housing: { homeowner, tenant },
        insurance: { mutuelle: insMutuelle, rssb: insRssb, mmi: insMmi, private: insPrivate, none: insNone }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'citizens');
    });

    return () => {
      unsubCitizens();
      unsubIsibos();
    };
  }, [selectedVillage]);

  const growthChartData = {
    labels: chartData.growth.labels,
    datasets: [
      {
        label: 'New Registrations',
        data: chartData.growth.data,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#8b5cf6',
      }
    ]
  };

  const demoChartData = {
    labels: chartData.demographics.labels,
    datasets: [
      {
        label: 'Population by Age',
        data: chartData.demographics.data,
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
        borderRadius: 6,
      }
    ]
  };

  const housingChartData = {
    labels: ['Homeowner', 'Tenant'],
    datasets: [
      {
        data: [chartData.housing.homeowner, chartData.housing.tenant],
        backgroundColor: ['#2563eb', '#f59e0b'],
        borderWidth: 0,
      }
    ]
  };

  const insuranceChartData = {
    labels: ['Mutuelle', 'RSSB', 'MMI', 'Private', 'None'],
    datasets: [
      {
        data: [chartData.insurance.mutuelle, chartData.insurance.rssb, chartData.insurance.mmi, chartData.insurance.private, chartData.insurance.none],
        backgroundColor: ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'],
        borderWidth: 0,
      }
    ]
  };
  return (
    <div className="animate-in fade-in duration-1000 relative h-full w-full flex flex-col items-center justify-center overflow-hidden dashboard-viewport">
      {/* Cinematic Moon Animation */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] md:w-[1400px] md:h-[1400px] rounded-full overflow-hidden opacity-70">
          <div className="w-full h-full bg-cover bg-center rounded-full shadow-[0_0_200px_rgba(255,255,255,0.2),inset_-100px_-100px_200px_rgba(0,0,0,0.95)] border-4 border-white/5 animate-moon-hero" 
               style={{ backgroundImage: "url('https://images.unsplash.com/photo-1532767153582-b1a0e5145009?w=1600&q=95')" }} />
        </div>
      </div>

      <div className="relative z-10 text-center animate-in zoom-in-95 duration-1000">
        <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10 mb-8 backdrop-blur-xl">
          <MapPin size={16} className="text-blue-400" />
          <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">{selectedVillage || 'Nyanza'} Jurisdiction</span>
        </div>
        <h1 className="text-8xl md:text-[10rem] font-black text-white tracking-tighter leading-none mb-6">
          {selectedVillage?.toUpperCase() || 'NYANZA'} <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/10">{selectedVillage ? 'VILLAGE' : 'CELL'}</span>
        </h1>
        <p className="text-xl text-white/40 font-light max-w-2xl mx-auto leading-relaxed">
          Welcome to the administrative portal for {selectedVillage || 'Nyanza Cell'}. 
          Access secure records, citizen databases, and operational tools for local governance.
        </p>
      </div>

    </div>
  );
}


function StatCard({ icon, iconBg, title, value, trend, trendText }: any) {
  return (
    <div className="modern-stat-card group">
      <div className="flex items-center">
        <div className={`stat-icon-wrap ${iconBg}`}>
          {icon}
        </div>
        <div>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{title}</div>
          <div className="text-3xl font-extrabold text-slate-800 dark:text-white leading-none mb-2">{value}</div>
          <div className={`text-xs font-bold flex items-center gap-1 ${trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
            {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{trendText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoCard({ label, value, max, color, textColor }: any) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="demo-card">
      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{label}</div>
      <div className={`text-3xl font-extrabold mb-3 ${textColor}`}>{value}</div>
      <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
