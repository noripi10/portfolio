import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Link, Redirect, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

import { StoreLinks } from '@/components/developmentList/StoreLinks.web';
import { projects, showcases, type Project, type Showcase } from '@/constants/development/catalog';
import { APP_POLICIES } from '@/constants/development/policies';

import '@/style/showcase.css';

export async function generateStaticParams() {
  return projects.map(({ slug }) => ({ app: slug }));
}

const site = 'https://www.noripi10.dev';

function ShowcasePage({ project, showcase }: { project: Project; showcase: Showcase }) {
  const { name, slug, status, stores, url } = project;
  const { screens, headline, intro, format, initialImage } = showcase;
  const [screen, setScreen] = useState(() => screens.find((s) => s.image === initialImage) ?? screens[0]);
  const policy = APP_POLICIES[slug];
  const path = `/development/${slug}`;
  const title = `${name} | ${showcase.title}`;

  return (
    <ScrollView style={{ flex: 1 }}>
      <Head>
        <title>{`${title} | H.S`}</title>
        <meta name='description' content={project.description} />
        {status === 'draft' && <meta name='robots' content='noindex' />}
      </Head>
      {status !== 'draft' && (
        <Head>
          <link rel='canonical' href={site + path} />
          <meta property='og:title' content={title} />
          <meta property='og:type' content='website' />
          <meta property='og:url' content={site + path} />
          <meta property='og:description' content={project.description} />
          <meta property='og:image' content={site + url} />
        </Head>
      )}
      <article className='showcase' data-theme={showcase.theme} data-format={format} lang='ja'>
        <div className='showcase-hero'>
          <div className='showcase-info'>
            <header>
              <img src={url} width='76' height='76' alt='' />
              <h1>{name}</h1>
              {status !== 'published' && (
                <span data-status={status}>{status === 'draft' ? '下書き' : 'アーカイブ'}</span>
              )}
            </header>
            <h2 className={headline[0].startsWith('「') ? 'opening-quote' : undefined}>
              {headline[0]}
              <br />
              {headline[1]}
            </h2>
            {intro.split('\n').map((line) => (
              <p key={line}>{line}</p>
            ))}
            <StoreLinks status={status} stores={stores} />
            <div className='showcase-steps' role='group' aria-label={`${name}の画面を切り替え`}>
              {screens.map((step) => (
                <button key={step.image} type='button' aria-pressed={screen === step} onClick={() => setScreen(step)}>
                  {step.label}
                </button>
              ))}
            </div>
            <p className='showcase-caption' aria-live='polite'>
              {screen.description}
            </p>
          </div>
          <figure>
            <div className='showcase-frame'>
              <img src={`/images/${slug}/${screen.image}`} alt={screen.alt} />
            </div>
            <figcaption>
              {status === 'draft' ? '試作画面' : name} · {screen.label}
            </figcaption>
          </figure>
        </div>
        <section>
          <h2>{showcase.detailTitle}</h2>
          {showcase.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
        <footer>
          {showcase.note && <p>{showcase.note}</p>}
          <nav aria-label={`${name}の関連ページ`}>
            {policy?.privacy && <Link href={`${path}/privacy`}>プライバシーポリシー</Link>}
            {policy?.terms && <Link href={`${path}/terms`}>利用規約</Link>}
            <Link href={`/contact?app=${project.contactApp}`}>お問い合わせ</Link>
            <Link href='/development'>アプリ一覧に戻る</Link>
          </nav>
        </footer>
      </article>
    </ScrollView>
  );
}

export default function AppPage() {
  const { app } = useLocalSearchParams<{ app: string }>();
  const project = projects.find(({ slug }) => slug === app);

  if (Platform.OS !== 'web' || !project || !showcases[app]) return <Redirect href='/development' />;

  return <ShowcasePage key={app} project={project} showcase={showcases[app]} />;
}
