import { useLiveQuery } from '@sanity/preview-kit'
import IndexPage, { type IndexPageProps } from 'components/IndexPage'
import {
  arrangeHomePosts,
  homePostsQuery,
  type HomePostsResult,
  type Settings,
  settingsQuery,
} from 'lib/sanity.queries'

export default function PreviewIndexPage(props: IndexPageProps) {
  const [home, loadingPosts] = useLiveQuery<HomePostsResult | null>(
    null,
    homePostsQuery,
  )
  const [settings, loadingSettings] = useLiveQuery<Settings>(
    props.settings,
    settingsQuery,
  )

  return (
    <IndexPage
      preview
      loading={loadingPosts || loadingSettings}
      posts={home ? arrangeHomePosts(home) : props.posts}
      settings={settings || {}}
    />
  )
}
