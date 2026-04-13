import { useState } from 'react';
import { TABS } from '../constants';
import { buildExportText, copyToClipboard, downloadAsFile } from '../utils/exportBrief';
import { exportAsPdf } from '../utils/exportPdf';
import { useToast } from './ToastProvider';
import ChatPanel from './ChatPanel';

import IntelBrief    from './tabs/IntelBrief';
import PainPoints    from './tabs/PainPoints';
import Proposal      from './tabs/Proposal';
import BattleCard    from './tabs/BattleCard';
import EmailSequence from './tabs/EmailSequence';

const TAB_COMPONENTS = {
  brief:    (result, ac, briefId) => <IntelBrief    data={result.intelligenceBrief}    accentColor={ac} />,
  pain:     (result, ac, briefId) => <PainPoints    data={result.painPoints}            accentColor={ac} />,
  proposal: (result, ac, briefId) => <Proposal      data={result.proposal}              accentColor={ac} />,
  compete:  (result, ac, briefId) => <BattleCard    data={result.competitorBattleCard}  accentColor={ac} />,
  sequence: (result, ac, briefId) => <EmailSequence data={result.followUpSequence}      accentColor={ac} briefId={briefId} />,
};

export default function ResultTabs({ result, form, brand, accentColor, onUpgrade, briefId }) {
  const [activeTab, setActiveTab] = useState('brief');
  const [exportingPdf, setExportingPdf] = useState(false);
  const toast = useToast();

  const handleCopy = async () => {
    const text = buildExportText({
      result,
      form,
      brandName: brand.name,
      tier: brand.tier,
      powered: brand.powered,
    });
    const ok = await copyToClipboard(text);
    if (ok) toast('Brief copied to clipboard', 'success');
    else     toast('Copy failed — use Download instead', 'error');
  };

  const handleDownload = () => {
    const text = buildExportText({
      result,
      form,
      brandName: brand.name,
      tier: brand.tier,
      powered: brand.powered,
    });
    const slug = (form.prospect || 'brief').toLowerCase().replace(/\s+/g, '-');
    downloadAsFile(text, `pitchmind-${slug}.txt`);
    toast('Brief downloaded', 'success');
  };

  const handlePdf = async () => {
    if (brand.tier === 'FREE') {
      onUpgrade();
      return;
    }
    setExportingPdf(true);
    try {
      await exportAsPdf({
        result,
        form,
        brandName: brand.name,
        accentColor,
        powered: brand.powered,
      });
      toast('PDF exported', 'success');
    } catch (err) {
      console.error('PDF export error:', err);
      toast('PDF export failed — try downloading as .TXT instead', 'error', 5000);
    } finally {
      setExportingPdf(false);
    }
  };

  const renderActive = TAB_COMPONENTS[activeTab];

  return (
    <div>
      {/* Tab bar */}
      <div className="tab-bar" style={{ marginBottom: 15 }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab-btn${activeTab === t.id ? ' active' : ''}`}
            style={activeTab === t.id ? { background: accentColor } : {}}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Active tab content */}
      <div style={{ minHeight: 200 }}>
        {renderActive ? renderActive(result, accentColor, briefId) : null}
      </div>

      {/* Chat with brief */}
      {briefId && <ChatPanel briefId={briefId} accentColor={accentColor} />}

      {/* Action row */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20, flexWrap: 'wrap' }}>
        <button className="btn btn-accent-outline" onClick={onUpgrade}>
          UPGRADE TIER →
        </button>
        <button
          className="btn btn-success-outline"
          onClick={handlePdf}
          disabled={exportingPdf}
          title={brand.tier === 'FREE' ? 'PDF export requires PRO or Agency' : ''}
          style={brand.tier === 'FREE' ? { opacity: 0.5 } : {}}
        >
          {exportingPdf ? 'EXPORTING...' : brand.tier === 'FREE' ? 'PDF (PRO+) ↑' : 'DOWNLOAD PDF ↓'}
        </button>
        <button className="btn btn-ghost" onClick={handleDownload}>
          DOWNLOAD .TXT ↓
        </button>
        <button className="btn btn-ghost" onClick={handleCopy}>
          COPY BRIEF →
        </button>
      </div>
    </div>
  );
}
