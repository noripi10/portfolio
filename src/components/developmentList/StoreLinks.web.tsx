import type { Project } from '@/constants/development/catalog';
import { ExternalLink } from '@/components/ExternalLink';

import './StoreLinks.css';

export function StoreLinks({ status, stores }: Pick<Project, 'status' | 'stores'>) {
  if (status !== 'published' || (!stores.ios && !stores.android && !stores.chrome)) return null;

  return (
    <div className='app-stores'>
      {stores.ios && (
        <ExternalLink href={stores.ios}>
          <img src='/images/AppleStore.png' alt='App Storeでダウンロード' width='126' height='42' />
        </ExternalLink>
      )}
      {stores.android && (
        <ExternalLink href={stores.android}>
          <img src='/images/GooglePlay.png' alt='Google Playで手に入れる' width='142' height='42' />
        </ExternalLink>
      )}
      {stores.chrome && (
        <ExternalLink className='chrome-store' href={stores.chrome}>
          Chrome ウェブストアで見る ↗
        </ExternalLink>
      )}
    </div>
  );
}
