import React from 'react';
import { ExternalLink, HardDrive, Lock, ShieldCheck, Trash2, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-modal-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1624] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <h2
                id="privacy-policy-modal-title"
                className="text-sm font-semibold text-slate-900 dark:text-white"
              >
                Privacy Policy — LocalMark Studio
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                100% Client-Side &amp; Offline · Zero Cloud Uploads · Effective December 2026
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy dialog"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {/* Core Guarantee Banner */}
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-200 flex items-start gap-3">
            <Lock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-emerald-900 dark:text-emerald-100">
                Your photos, videos, and logos never leave your device.
              </div>
              <p className="mt-1 opacity-90">
                LocalMark runs entirely inside your web browser using local memory, HTML5 Canvas,
                MediaRecorder, and Web APIs. We do not operate a media backend, and zero bytes of
                your media are ever uploaded to any server or third party.
              </p>
            </div>
          </div>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>1. Information We Do Not Collect</span>
            </h3>
            <p>
              LocalMark does <strong>not</strong> collect, transmit, store, or inspect:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your imported photos, videos, watermark logos, or exported watermarked files.</li>
              <li>EXIF camera metadata, GPS tags, filenames, or folder contents.</li>
              <li>Personal information, accounts, IP addresses, or usage analytics.</li>
              <li>Advertising identifiers, tracking pixels, or third-party behavioral cookies.</li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>2. Local Browser Storage</span>
            </h3>
            <p>
              To preserve your studio preferences between sessions, LocalMark stores a small amount
              of configuration data locally in your browser&apos;s{' '}
              <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                localStorage
              </code>
              :
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Theme preference (Dark or Light mode).</li>
              <li>Custom watermark presets you explicitly choose to save.</li>
              <li>Optional sound alert settings (enabled state, chime theme, and volume).</li>
              <li>Names of recent folders you have manually imported or exported to.</li>
            </ul>
            <p>
              This data stays strictly on your device and is never transmitted over the network.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              3. File &amp; Folder Permissions
            </h3>
            <p>
              When you choose files, import a folder, or click <strong>Save All to Folder</strong>,
              your browser prompts you for explicit read or write permission using standard Web
              File APIs (File System Access API / browser downloads). LocalMark can only access the
              specific files or destination directory you explicitly approve for that action and
              never accesses your filesystem in the background.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>4. Clearing Your Data</span>
            </h3>
            <p>
              All loaded media and generated blobs live in temporary browser memory and are released
              immediately when you click <strong>Clear All</strong>, <strong>Reset All</strong>, or
              close the tab. You can also erase saved presets and theme preferences at any time via
              your browser&apos;s site data settings.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              5. Open Source Transparency &amp; Contact
            </h3>
            <p>
              LocalMark is open-source software released under the MIT License by{' '}
              <a
                href="https://github.com/itz-rj-here"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
              >
                <span>Itz RJ (github.com/itz-rj-here)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              . You can audit the complete source code at any time to verify these privacy
              guarantees.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Zero telemetry · 100% local processing
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
