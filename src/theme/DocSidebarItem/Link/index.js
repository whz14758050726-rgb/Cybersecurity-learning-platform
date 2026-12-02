import React from 'react';
import clsx from 'clsx';
import { ThemeClassNames } from '@docusaurus/theme-common';
import { isActiveSidebarItem } from '@docusaurus/plugin-content-docs/client';
import Link from '@docusaurus/Link';
import isInternalUrl from '@docusaurus/isInternalUrl';
import IconExternalLink from '@theme/Icon/ExternalLink';
import lessonsData from '@site/src/data/lessons.json';
import { DoneCheckbox } from '@site/src/components';
import styles from './styles.module.css';

const lessonIds = new Set(lessonsData.map((l) => l.id));

function lessonIdFromHref(href) {
  const m = String(href || '').match(/\/(m\d+-[a-z0-9-]+)\/?(?:[?#].*)?$/i);
  return m && lessonIds.has(m[1]) ? m[1] : null;
}

function LinkLabel({ label }) {
  return <span className={styles.linkLabel}>{label}</span>;
}

export default function DocSidebarItemLink({
  item,
  onItemClick,
  activePath,
  level,
  ...props
}) {
  const { href, label, className, autoAddBaseUrl } = item;
  const isActive = isActiveSidebarItem(item, activePath);
  const isInternalLink = isInternalUrl(href);
  const lessonId = lessonIdFromHref(href);
  return (
    <li
      className={clsx(
        ThemeClassNames.docs.docSidebarItemLink,
        ThemeClassNames.docs.docSidebarItemLinkLevel(level),
        'menu__list-item',
        className,
      )}
      key={label}
      style={lessonId ? { display: 'flex', alignItems: 'flex-start' } : undefined}
    >
      {lessonId && (
        <span style={{ margin: '0.45rem 0 0 0.35rem', flex: 'none' }}>
          <DoneCheckbox lessonId={lessonId} />
        </span>
      )}
      <Link
        className={clsx('menu__link', !isInternalLink && styles.menuExternalLink, {
          'menu__link--active': isActive,
        })}
        style={lessonId ? { flex: 1, minWidth: 0 } : undefined}
        autoAddBaseUrl={autoAddBaseUrl}
        aria-current={isActive ? 'page' : undefined}
        to={href}
        {...(isInternalLink && {
          onClick: onItemClick ? () => onItemClick(item) : undefined,
        })}
        {...props}
      >
        <LinkLabel label={label} />
        {!isInternalLink && <IconExternalLink />}
      </Link>
    </li>
  );
}
