import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Check, X } from 'lucide-react';

export const moveItem = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

/* Fisher–Yates, and never the order it started in, so a round always has something to do. */
export const shuffleAway = (list) => {
  if (list.length < 2) return [...list];
  let next;
  do {
    next = [...list];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
  } while (next.every((item, i) => item === list[i]));
  return next;
};

/*
 * A list to put in order on the dark stage. Three ways to move things, so it works for a mouse,
 * a thumb and a keyboard: tap two items to swap them, nudge one with its arrows, or drag it.
 * Without onChange it is read-only; marks (true/false per row) then tick the rows that were right.
 */
const OrderList = ({ items, getKey, getLabel, renderDetail, onChange, accent = 'bg-brand-blue', lang, marks }) => {
  const [selectedKey, setSelectedKey] = useState(null);
  const [dragFrom, setDragFrom] = useState(null);
  const [dropAt, setDropAt] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const readOnly = !onChange;

  const nudge = (index, to) => {
    if (to < 0 || to >= items.length) return;
    onChange(moveItem(items, index, to));
    setSelectedKey(null);
    setAnnouncement(`${getLabel(items[index])} moved to position ${to + 1}.`);
  };

  const tap = (index) => {
    const key = getKey(items[index]);
    if (selectedKey === null) {
      setSelectedKey(key);
      setAnnouncement(`${getLabel(items[index])} picked. Choose another to swap it with.`);
      return;
    }
    if (selectedKey === key) {
      setSelectedKey(null);
      setAnnouncement('');
      return;
    }
    const other = items.findIndex((it) => getKey(it) === selectedKey);
    const next = [...items];
    [next[other], next[index]] = [next[index], next[other]];
    onChange(next);
    setSelectedKey(null);
    setAnnouncement(`${getLabel(items[index])} and ${getLabel(items[other])} swapped.`);
  };

  const endDrag = () => {
    setDragFrom(null);
    setDropAt(null);
  };

  return (
    <>
      <ol className="space-y-2.5" lang={lang}>
        {items.map((item, index) => {
          const key = getKey(item);
          const selected = selectedKey === key;
          const mark = marks ? marks[index] : undefined;
          const rowTone = selected
            ? `${accent} text-white`
            : mark === true
            ? 'bg-emerald-600/25 text-white'
            : 'bg-white/10 text-white';
          return (
            <li
              key={key}
              draggable={!readOnly}
              onDragStart={(e) => {
                setDragFrom(index);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(key));
              }}
              onDragOver={(e) => {
                if (readOnly || dragFrom === null) return;
                e.preventDefault();
                if (dropAt !== index) setDropAt(index);
              }}
              onDrop={(e) => {
                if (readOnly || dragFrom === null) return;
                e.preventDefault();
                if (dragFrom !== index) {
                  onChange(moveItem(items, dragFrom, index));
                  setAnnouncement(`${getLabel(items[dragFrom])} moved to position ${index + 1}.`);
                }
                setSelectedKey(null);
                endDrag();
              }}
              onDragEnd={endDrag}
              className={`flex items-stretch gap-2 rounded-2xl transition-[background-color,box-shadow,opacity] duration-200 ${rowTone} ${
                dropAt === index && dragFrom !== index ? 'ring-2 ring-white' : ''
              } ${dragFrom === index ? 'opacity-50' : ''} ${readOnly ? '' : 'cursor-grab active:cursor-grabbing'}`}
            >
              {readOnly ? (
                <div className="flex-1 flex items-center gap-4 px-4 md:px-5 py-3 min-h-[64px]">
                  <Position n={index + 1} selected={false} />
                  <ItemText label={getLabel(item)} detail={renderDetail && renderDetail(item)} />
                  {mark !== undefined && (
                    <span className="flex-shrink-0" title={mark ? 'You had this one in place' : 'Not where you had it'}>
                      {mark ? (
                        <Check className="w-6 h-6 text-emerald-300" aria-label="You had this one in place" />
                      ) : (
                        <X className="w-6 h-6 text-white/50" aria-label="Not where you had it" />
                      )}
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => tap(index)}
                    aria-pressed={selected}
                    className="flex-1 flex items-center gap-4 px-4 md:px-5 py-3 min-h-[64px] text-left rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Position n={index + 1} selected={selected} />
                    <ItemText label={getLabel(item)} detail={renderDetail && renderDetail(item)} />
                  </button>
                  <div className="flex items-center gap-1.5 pr-2">
                    <ArrowButton
                      label={`Move ${getLabel(item)} up`}
                      disabled={index === 0}
                      onClick={() => nudge(index, index - 1)}
                    >
                      <ArrowUp className="w-5 h-5" aria-hidden="true" />
                    </ArrowButton>
                    <ArrowButton
                      label={`Move ${getLabel(item)} down`}
                      disabled={index === items.length - 1}
                      onClick={() => nudge(index, index + 1)}
                    >
                      <ArrowDown className="w-5 h-5" aria-hidden="true" />
                    </ArrowButton>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ol>
      {!readOnly && (
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      )}
    </>
  );
};

const Position = ({ n, selected }) => (
  <span
    className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center text-base font-bold tabular-nums ${
      selected ? 'bg-black/20' : 'bg-white/15'
    }`}
    aria-hidden="true"
  >
    {n}
  </span>
);

const ItemText = ({ label, detail }) => (
  <span className="flex-1 min-w-0">
    <span className="block text-lg md:text-xl font-semibold leading-snug">{label}</span>
    {detail && <span className="block mt-0.5 text-base text-white/80">{detail}</span>}
  </span>
);

// aria-disabled rather than disabled, so focus stays on the arrow when its item reaches an end.
const ArrowButton = ({ label, disabled, onClick, children }) => (
  <button
    type="button"
    aria-label={label}
    aria-disabled={disabled || undefined}
    onClick={disabled ? undefined : onClick}
    className={`w-12 h-12 flex items-center justify-center rounded-xl bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
      disabled ? 'opacity-30 cursor-default' : 'hover:bg-white/25'
    }`}
  >
    {children}
  </button>
);

export default OrderList;
