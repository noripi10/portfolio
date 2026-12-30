import { Link } from 'expo-router';

import { projects } from '@/constants/development/catalog';
import { APP_POLICIES, POLICY_LABELS, type PolicyKind } from '@/constants/development/policies';

import { StoreLinks } from './StoreLinks.web';
import './DevelopmentList.css';

const POLICY_KINDS: PolicyKind[] = ['privacy', 'terms'];

export const DevelopmentList = () => {
  return (
    <div className='card-container'>
      {projects.map((item) => (
        <div key={item.slug} className='card' lang='ja'>
          <div className='card-heading'>
            <h1 className='card-title'>{item.name}</h1>
            {item.status !== 'published' && (
              <span className='card-status' data-status={item.status}>
                {item.status === 'draft' ? '下書き' : 'アーカイブ'}
              </span>
            )}
          </div>
          <div className='card-image-container'>
            <img src={item.url} className='card-image' alt='' />
          </div>
          <p className='description'>{item.description}</p>
          <div className='card-list'>
            {item.technology.map((tech) => (
              <code key={tech} className='card-code'>
                {tech}
              </code>
            ))}
          </div>
          <Link href={`/development/${item.slug}`} className='card-overview'>
            {item.status === 'archived' ? '紹介を見る' : '使い方を見る'} <span aria-hidden='true'>→</span>
          </Link>
          <StoreLinks status={item.status} stores={item.stores} />
          <div className='card-list card-policy-links'>
            {POLICY_KINDS.filter((kind) => APP_POLICIES[item.slug]?.[kind]).map((kind) => (
              <Link key={kind} href={`/development/${item.slug}/${kind}`} style={policyLinkStyle}>
                {POLICY_LABELS[kind]}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const policyLinkStyle = {
  color: '#8ab4f8',
  fontSize: 14,
  textDecorationLine: 'underline',
} as const;
