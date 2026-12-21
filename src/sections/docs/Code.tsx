import { useState } from 'react';
import Icon from '../../components/Icon';
import { CODE } from './codeSamples';

const KW: Record<string, string> = {
  ts: 'import|from|const|let|var|await|async|function|return|new|if|else|for|of|in|export|type|interface|enum|true|false|null|undefined|throw|as|typeof',
  rust: 'pub|fn|let|mut|use|struct|impl|enum|match|if|else|return|Ok|Err|Some|None|self|Self|crate|mod|const|as|for|in|true|false|where|u8|u32|u64|u128|Vec',
  sh: 'npm|npx|pnpm|install|add|cargo|terminal|afterq|launch|create',
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Small regex highlighter: comments, strings, numbers, keywords, calls, types, flags. */
export function highlight(src: string, lang: string) {
  const com = lang === 'sh' ? '#[^\\n]*' : '\\/\\/[^\\n]*';
  const re = new RegExp('(' + com + ')|("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\')|\\b(0x[0-9a-fA-F]+|\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?n?)\\b|\\b(' + KW[lang] + ')\\b|\\b([a-z_][A-Za-z0-9_]*)(?=\\s*[(!])|\\b([A-Z][A-Za-z0-9_]*)\\b|(--[a-z-]+)', 'g');
  let out = '', last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'k' : m[5] ? 'f' : m[6] ? 't' : 'k';
    out += '<span class="tk-' + cls + '">' + esc(m[0]) + '</span>';
    last = re.lastIndex;
  }
  out += esc(src.slice(last));
  return out.split('\n').map((l) => '<span class="ln">' + (l || ' ') + '</span>').join('');
}

export default function Code({ id }: { id: string }) {
  const tabs = CODE[id];
  const [i, setI] = useState(0);
  const [copied, setCopied] = useState('Copy');
  if (!tabs) return null;
  const [, lang, file, src] = tabs[i];
  const copy = async () => {
    try { await navigator.clipboard.writeText(src); setCopied('Copied'); } catch { setCopied('Select & copy'); }
    setTimeout(() => setCopied('Copy'), 1600);
  };
  return (
    <div className="code" data-code={id}>
      <div className="code-h">
        {tabs.map((t, j) => <button key={j} className={'tab' + (j === i ? ' on' : '')} onClick={() => setI(j)}>{t[0]}</button>)}
        <span className="fname">{file}</span>
        <button className="btn btn-ghost btn-xs copy" onClick={copy}><Icon id="i-copy" /><span>{copied}</span></button>
      </div>
      <pre dangerouslySetInnerHTML={{ __html: highlight(src, lang) }} />
    </div>
  );
}
