import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { countryName, flag } from '../lib/taxonomy';
import { fullDate, plural } from '../lib/format';
import { useAsync, useTitle, Crumb, Loading, ErrorBox, Empty, Avatar, UserText } from '../components/ui';

export function Contributions({ data, own }) {
  const total = data.resources.length + data.tools.length + data.threads.length + data.photos;
  if (!total) {
    return own
      ? <p className="muted" style={{ margin: 0 }}>Nothing yet. <Link to="/resources/new">Share a resource</Link>, <Link to="/tools/new">add a tool</Link> or <Link to="/community/new">start a discussion</Link>.</p>
      : <p className="muted" style={{ margin: 0 }}>No public contributions yet.</p>;
  }
  const group = (title, rows, base, key) => rows.length > 0 && (
    <>
      <h3 style={{ fontSize: 'var(--step-0)', marginTop: '1rem' }}>{title}</h3>
      <ul className="link-list">
        {rows.map((r) => <li key={r.id}><Link to={`${base}/${r.id}`}>{r[key]}</Link><span className="small muted">{fullDate(r.created_at)}</span></li>)}
      </ul>
    </>
  );
  return (
    <div>
      {group('Resources', data.resources, '/resources', 'title')}
      {group('AI tools', data.tools, '/tools', 'name')}
      {group('Discussions', data.threads, '/community', 'title')}
      {data.photos > 0 && <p className="small" style={{ marginTop: '1rem' }}><Link to="/gallery">{plural(data.photos, 'photo')} in the gallery</Link></p>}
    </div>
  );
}

export default function Person() {
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(async () => {
    const [profile, contributions] = await Promise.all([api.profiles.get(id), api.profiles.contributions(id)]);
    return profile ? { profile, contributions } : null;
  }, [id]);
  useTitle(data?.profile?.display_name || 'Member');

  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 820 }}>
        <Crumb to="/community">Community</Crumb>
        {loading && <Loading rows={2} />}
        {error && <ErrorBox error={error} retry={reload} />}
        {!loading && !error && !data && <Empty title="This member was not found" />}
        {data && (
          <>
            <header style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.5rem' }}>
              <Avatar profile={data.profile} size="lg" />
              <div>
                <h1 style={{ margin: 0 }}>{data.profile.display_name}</h1>
                <p className="muted" style={{ margin: 0 }}>
                  {data.profile.country && <>{flag(data.profile.country)} {countryName(data.profile.country)}</>}
                  {data.profile.country && data.profile.organisation && ', '}
                  {data.profile.organisation}
                </p>
                <p className="small muted" style={{ margin: 0 }}>Member since {fullDate(data.profile.created_at)}</p>
              </div>
            </header>
            {data.profile.bio && <div className="panel" style={{ marginBottom: '1.5rem' }}><UserText text={data.profile.bio} /></div>}
            <div className="panel"><h2>Contributions</h2><Contributions data={data.contributions} /></div>
          </>
        )}
      </div>
    </div>
  );
}
