import styles from './page.module.css';
import Header from '@/components/Layout/Header';
import WorkflowSidebar from '@/components/Workflow/WorkflowSidebar';
import ControlPanel from '@/components/Workflow/ControlPanel';
import ManualPanel from '@/components/Manual/ManualPanel';

export default function Home() {
  return (
    <div className={styles.dashboard}>
      <Header />
      
      <main className={styles.container}>
        {/* Left: Workflow Steps Navigation */}
        <aside className={styles.sidebar}>
          <WorkflowSidebar />
        </aside>
        
        {/* Center: Main Control / Option Panel */}
        <section className={styles.mainContent}>
          <ControlPanel />
        </section>
        
        {/* Right: Real-time Preview Area */}
        <aside className={styles.previewArea}>
          <ManualPanel />
        </aside>
      </main>
    </div>
  );
}
