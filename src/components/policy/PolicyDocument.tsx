import { Fragment } from 'react';
import { StyleSheet, TextProps, View } from 'react-native';

import { Link } from 'expo-router';
import { useTheme } from 'expo-router/react-navigation';

import { ExternalLink } from '@/components/ExternalLink';
import { NativeText } from '@/components/Text';

type Block = { type: 'h2' | 'h3' | 'p'; text: string } | { type: 'ul'; items: string[] };

/**
 * 規約の本文に使う最小限の Markdown（## / ### 見出し、- リスト、[text](url) リンク）をブロックに分ける。
 * 空行は区切りとして読み飛ばし、それ以外の 1 行を 1 段落として扱う。
 */
const parseBlocks = (source: string): Block[] => {
  const blocks: Block[] = [];

  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();

    if (!line) continue;

    if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.slice(4) });
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'h2', text: line.slice(3) });
    } else if (line.startsWith('- ')) {
      const last = blocks.at(-1);

      if (last?.type === 'ul') {
        last.items.push(line.slice(2));
      } else {
        blocks.push({ type: 'ul', items: [line.slice(2)] });
      }
    } else {
      blocks.push({ type: 'p', text: line });
    }
  }

  return blocks;
};

const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

const InlineText = ({ text }: { text: string }) => {
  const theme = useTheme();
  const linkStyle = [styles.link, { color: theme.colors.primary }];
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(LINK_PATTERN)) {
    const [whole, label, href] = match;

    nodes.push(text.slice(lastIndex, match.index));
    // サイト内のページとメールは同じタブで開き、外部サイトだけ別タブにする
    nodes.push(
      href.startsWith('/') || href.startsWith('mailto:') ? (
        <Link key={match.index} href={href} style={linkStyle}>
          {label}
        </Link>
      ) : (
        <ExternalLink key={match.index} href={href} style={linkStyle}>
          {label}
        </ExternalLink>
      )
    );
    lastIndex = match.index + whole.length;
  }

  nodes.push(text.slice(lastIndex));

  return nodes.map((node, index) => <Fragment key={index}>{node}</Fragment>);
};

/** Web では role と aria-level から h1〜h3 が出力される */
export const Heading = ({ level, ...props }: TextProps & { level: 1 | 2 | 3 }) => (
  <NativeText role='heading' {...({ 'aria-level': level } as TextProps)} {...props} />
);

export const PolicyDocument = ({ source }: { source: string }) => {
  const theme = useTheme();

  return (
    <View style={styles.document}>
      {parseBlocks(source).map((block, index) => {
        switch (block.type) {
          case 'h2':
            return (
              <Heading key={index} level={2} style={[styles.h2, { borderBottomColor: theme.colors.border }]}>
                {block.text}
              </Heading>
            );
          case 'h3':
            return (
              <Heading key={index} level={3} style={styles.h3}>
                {block.text}
              </Heading>
            );
          case 'ul':
            return (
              <View key={index} role='list' style={styles.list}>
                {block.items.map((item, itemIndex) => (
                  <View key={itemIndex} role='listitem' style={styles.listItem}>
                    <NativeText style={styles.bullet}>・</NativeText>
                    <NativeText style={styles.listItemText}>
                      <InlineText text={item} />
                    </NativeText>
                  </View>
                ))}
              </View>
            );
          case 'p':
            return (
              // react-native の型には無いが、react-native-web は role='paragraph' を <p> にする
              <NativeText key={index} {...({ role: 'paragraph' } as object)} style={styles.paragraph}>
                <InlineText text={block.text} />
              </NativeText>
            );
        }
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  document: {
    rowGap: 12,
  },
  h2: {
    marginTop: 20,
    paddingBottom: 6,
    borderBottomWidth: 1,
    fontSize: 20,
    fontWeight: '700',
  },
  h3: {
    marginTop: 8,
    fontSize: 17,
    fontWeight: '700',
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 26,
  },
  list: {
    rowGap: 6,
  },
  listItem: {
    flexDirection: 'row',
  },
  bullet: {
    width: 20,
    fontSize: 15,
    lineHeight: 26,
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 26,
  },
  link: {
    textDecorationLine: 'underline',
  },
});
