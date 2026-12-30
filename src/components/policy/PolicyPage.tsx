import { ScrollView, StyleSheet, View } from 'react-native';

import { Link, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { useTheme } from 'expo-router/react-navigation';

import { NativeText } from '@/components/Text';
import { getPolicy, POLICY_LABELS, PolicyKind } from '@/constants/development/policies';

import { Heading, PolicyDocument } from './PolicyDocument';

export const PolicyPage = ({ kind }: { kind: PolicyKind }) => {
  const theme = useTheme();
  const { app } = useLocalSearchParams<{ app: string }>();
  const policy = getPolicy(app, kind);
  const label = POLICY_LABELS[kind];
  const linkStyle = [styles.footerLink, { color: theme.colors.primary }];

  if (!policy) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Heading level={1} style={styles.title}>
          ページが見つかりません
        </Heading>
        <Link href='/development' style={linkStyle}>
          Development に戻る
        </Link>
      </ScrollView>
    );
  }

  const otherKind: PolicyKind = kind === 'privacy' ? 'terms' : 'privacy';
  const hasOther = !!getPolicy(app, otherKind);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Head>
        <title>{`${label} | ${policy.appName} | H.S`}</title>
        <meta name='description' content={`アプリ「${policy.appName}」の${label}です。`} />
        {policy.status === 'draft' && <meta name='robots' content='noindex' />}
      </Head>

      <NativeText style={styles.appName}>{policy.appName}</NativeText>
      <Heading level={1} style={styles.title}>
        {label}
      </Heading>

      <PolicyDocument source={policy.body} />

      <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
        {hasOther && (
          <Link href={`/development/${app}/${otherKind}`} style={linkStyle}>
            {POLICY_LABELS[otherKind]}
          </Link>
        )}
        <Link href={policy.contactApp ? `/contact?app=${policy.contactApp}` : '/contact'} style={linkStyle}>
          お問い合わせ
        </Link>
        <Link href={`/development/${app}`} style={linkStyle}>
          {policy.appName}の紹介
        </Link>
        <Link href='/development' style={linkStyle}>
          Development に戻る
        </Link>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 760,
    marginHorizontal: 'auto',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 48,
  },
  appName: {
    fontSize: 15,
    opacity: 0.7,
  },
  title: {
    marginTop: 4,
    marginBottom: 16,
    fontSize: 30,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginTop: 40,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  footerLink: {
    fontSize: 15,
    textDecorationLine: 'underline',
  },
});
