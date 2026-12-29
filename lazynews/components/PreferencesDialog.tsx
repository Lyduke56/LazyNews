'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { OUTLETS } from '@/lib/feeds';
import { TOPICS } from '@/lib/topics';
import { savePreferences, usePreferences, type Preferences } from '@/lib/usePreferences';

interface PreferencesDialogProps {
  open: boolean;
  onClose: () => void;
}

const toggle = (list: string[], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/**
 * Lets readers hide outlets and topics. Choices apply at once and are saved in
 * this browser. A native modal <dialog>: it traps focus and closes on Escape.
 */
export default function PreferencesDialog({ open, onClose }: PreferencesDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const prefs = usePreferences();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const update = (changes: Partial<Preferences>) => savePreferences({ ...prefs, ...changes });
  const hiddenCount = prefs.hiddenOutlets.length + prefs.hiddenTopics.length;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="preferences-title"
      className="m-auto w-[min(92vw,600px)] max-h-[88vh] rounded-2xl border border-neutral-300 bg-[#F4EEE0] p-0 text-[#32302f] shadow-xl backdrop:bg-[#32302f]/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="preferences-title" className="font-body text-[24px] sm:text-[28px] font-semibold leading-tight">
              Customize your feed
            </h2>
            <p className="mt-1 font-display text-[14px] text-[#847f7c]">
              Untick what you&apos;d rather not see. Saved in this browser only.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-[#847f7c] transition-colors hover:bg-[#e9e0d4] hover:text-[#32302f]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <fieldset>
          <legend className="mb-2 font-display text-[15px] font-bold">Outlets</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {OUTLETS.map((outlet) => (
              <PreferenceCheckbox
                key={outlet}
                label={outlet}
                checked={!prefs.hiddenOutlets.includes(outlet)}
                onChange={() => update({ hiddenOutlets: toggle(prefs.hiddenOutlets, outlet) })}
              />
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-display text-[15px] font-bold">Topics</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TOPICS.map((topic) => (
              <PreferenceCheckbox
                key={topic}
                label={topic}
                checked={!prefs.hiddenTopics.includes(topic)}
                onChange={() => update({ hiddenTopics: toggle(prefs.hiddenTopics, topic) })}
              />
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-3 border-t border-[#d2cac5] pt-4">
          <button
            type="button"
            onClick={() => savePreferences({ hiddenOutlets: [], hiddenTopics: [] })}
            disabled={hiddenCount === 0}
            className="font-display text-[14px] text-[#8b7355] underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
          >
            Show everything
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-neutral-300 bg-[#32302f] px-5 py-2 font-display text-[14px] text-white transition-colors hover:bg-black"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}

function PreferenceCheckbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-display text-[14px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#32302f] ${
        checked ? 'border-neutral-300 bg-white/70' : 'border-dashed border-neutral-300 bg-transparent text-[#847f7c] line-through'
      }`}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-[#8b7355]" />
      {label}
    </label>
  );
}
