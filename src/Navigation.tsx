import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { pages, type Page } from './model';

type Props = {
  page: Page;
  results: Page[];
  searching: boolean;
  navigate: () => void;
};

export function Navigation({ page, results, searching, navigate }: Props) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  function toggle(key: string) {
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function follow(key: Page) {
    const { group, family } = pages[key];
    const id = group + '-' + family;
    if (family && collapsed.has(id)) toggle(id);
    navigate();
  }

  function link(key: Page) {
    const { title, family, Icon } = pages[key];
    return (
      <a
        key={key}
        href={'#' + key}
        onClick={() => follow(key)}
        aria-current={page === key ? 'page' : undefined}
      >
        {!family && <Icon />}
        {title}
      </a>
    );
  }

  return (
    <nav aria-label="전시 목록">
      {results.map((key, i) => {
        const { group, family, Icon } = pages[key];
        const children = family
          ? results.filter((k) => pages[k].group === group && pages[k].family === family)
          : [];
        if (family && key !== children[0]) return null;
        const id = group + '-' + family;
        const expanded = searching || !collapsed.has(id);
        return (
          <div key={family ? id : key}>
            {(!i || pages[results[i - 1]].group !== group) && <h2>{group}</h2>}
            {family ? (
              <>
                <button
                  className="family"
                  aria-expanded={expanded}
                  aria-controls={'children-' + key}
                  disabled={searching}
                  onClick={() => toggle(id)}
                >
                  <Icon />
                  {family}
                  <ChevronDown />
                </button>
                <div className="variants" id={'children-' + key} hidden={!expanded}>
                  {children.map(link)}
                </div>
              </>
            ) : (
              link(key)
            )}
          </div>
        );
      })}
      {!results.length && <p>검색 결과가 없습니다.</p>}
    </nav>
  );
}
