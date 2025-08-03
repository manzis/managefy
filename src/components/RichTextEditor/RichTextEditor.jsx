'use client';

import { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import './editor.css';
export default function RichTextEditor({ onChange }) {
    const [isFocused, setIsFocused] = useState(false);
  
    const editor = useEditor({
      extensions: [
        StarterKit,
        Underline,
        Link,
        BulletList,
        OrderedList,
        ListItem,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
      ],
      content: '',
      onFocus: () => setIsFocused(true),
      onBlur: () => setIsFocused(false),
      onUpdate: ({ editor }) => {
        const html = editor.getHTML();
        if (onChange) {
          onChange(html); // 🔥 Send HTML back to parent
        }
      },
    });
  
    return (
      <div className="editor-wrapper">
        <MenuBar editor={editor} />
        <EditorContent
          editor={editor}
          className={`editor-content ${isFocused ? 'editor-focused' : ''}`}
        />
      </div>
    );
  }
  

function MenuBar({ editor }) {
  if (!editor) return null;

  const button = (label, action, isActive = false) => (
    <button
      onClick={action}
      className={`menu-btn ${isActive ? 'active' : ''}`}
    >
      {label}
    </button>
  );

  return (
    <div className="menu-bar">
      {button('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
      {button('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
      {button('U', () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
      {button('P', () => editor.chain().focus().setParagraph().run(), editor.isActive('paragraph'))}
      {button('H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }))}
      {button('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
      {button('UL', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
      {button('OL', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
    </div>
  );
}
