import { Link } from 'expo-router';

import { ExternalLink } from '@/components/ExternalLink';
import Develop from '@/constants/development/development.json';
import { APP_POLICIES, POLICY_LABELS, PolicyKind } from '@/constants/development/policies';
import './DevelopmentList.css';

const POLICY_KINDS: PolicyKind[] = ['privacy', 'terms'];

export const DevelopmentList = () => {
  return (
    <div className='card-container'>
      {Develop.map((item) => (
        <div key={item.name} className='card'>
          <h1 className='card-title'>{item.name}</h1>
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
          <div className='card-list'>
            {Object.entries(item.stores).map(([key, href]) => (
              <ExternalLink key={key} href={href}>
                <img
                  className={`card-store-img-${key}`}
                  alt={key}
                  src={
                    key === 'ios'
                      ? '/images/AppleStore.png'
                      : key === 'android'
                        ? '/images/GooglePlay.png'
                        : key === 'chrome'
                          ? '/images/Google-Chrome-Extensions.webp'
                          : ''
                  }
                />
              </ExternalLink>
            ))}
          </div>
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
