"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useState, type ReactNode } from "react";

/* List editors: add, remove and reorder items. Big touch targets for phones. */

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function ItemTools({
  index,
  count,
  onMove,
  onRemove,
  label,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  label: string;
}) {
  return (
    <div className="a-item-tools" role="group" aria-label={`${label} ${index + 1}`}>
      <button type="button" onClick={() => onMove(index - 1)} disabled={index === 0} aria-label="Move up">
        <ArrowUp size={16} />
      </button>
      <button type="button" onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label="Move down">
        <ArrowDown size={16} />
      </button>
      <button type="button" className="danger" onClick={onRemove} aria-label="Remove">
        <X size={16} />
      </button>
    </div>
  );
}

/** A list of whole items (FAQs, problems, services). */
export function ObjectList<T>({
  items,
  onChange,
  render,
  make,
  addLabel,
  itemLabel,
  max = 20,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, update: (item: T) => void, index: number) => ReactNode;
  make: () => T;
  addLabel: string;
  itemLabel: string;
  max?: number;
}) {
  return (
    <div className="a-objlist">
      {items.map((item, index) => (
        <div className="a-obj" key={index}>
          <div className="a-obj-head">
            <span className="a-obj-num">
              {itemLabel} {index + 1}
            </span>
            <ItemTools
              index={index}
              count={items.length}
              label={itemLabel}
              onMove={(to) => onChange(move(items, index, to))}
              onRemove={() => {
                if (window.confirm(`Remove ${itemLabel.toLowerCase()} ${index + 1}?`)) onChange(items.filter((_, i) => i !== index));
              }}
            />
          </div>
          {render(item, (value) => onChange(items.map((old, i) => (i === index ? value : old))), index)}
        </div>
      ))}
      {items.length < max && (
        <button type="button" className="a-add" onClick={() => onChange([...items, make()])}>
          <Plus size={18} aria-hidden="true" /> {addLabel}
        </button>
      )}
    </div>
  );
}

/** A list of short lines (bullets, steps). */
export function LineList({
  items,
  onChange,
  addLabel,
  placeholder,
  multiline = false,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  addLabel: string;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <div className="a-lines">
      {items.map((item, index) => (
        <div className="a-line" key={index}>
          <span className="a-line-num">{index + 1}</span>
          {multiline ? (
            <textarea
              className="a-input a-textarea"
              rows={2}
              value={item}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((old, i) => (i === index ? e.target.value : old)))}
            />
          ) : (
            <input
              className="a-input"
              value={item}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((old, i) => (i === index ? e.target.value : old)))}
            />
          )}
          <ItemTools
            index={index}
            count={items.length}
            label="Line"
            onMove={(to) => onChange(move(items, index, to))}
            onRemove={() => onChange(items.filter((_, i) => i !== index))}
          />
        </div>
      ))}
      <button type="button" className="a-add" onClick={() => onChange([...items, ""])}>
        <Plus size={18} aria-hidden="true" /> {addLabel}
      </button>
    </div>
  );
}

/** Place names as removable chips, with a box to add more. */
export function ChipList({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const [text, setText] = useState("");
  function add() {
    const parts = text
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .filter((part) => !items.includes(part));
    if (parts.length) onChange([...items, ...parts]);
    setText("");
  }
  return (
    <div className="a-chips">
      <div className="a-chip-wrap">
        {items.map((item, index) => (
          <span className="a-chip" key={item}>
            {item}
            <button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(items.filter((_, i) => i !== index))}>
              <X size={13} />
            </button>
          </span>
        ))}
      </div>
      <div className="a-chip-add">
        <input
          className="a-input"
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="a-btn" onClick={add} disabled={!text.trim()}>
          Add
        </button>
      </div>
    </div>
  );
}
