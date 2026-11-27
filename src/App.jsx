import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Resources from './pages/Resources';
import ResourceDetail from './pages/ResourceDetail';
import ResourceNew from './pages/ResourceNew';
import Guide from './pages/Guide';
import GuideChapter from './pages/GuideChapter';
import CaseStudy from './pages/CaseStudy';
import Tools from './pages/Tools';
import ToolDetail from './pages/ToolDetail';
import ToolNew from './pages/ToolNew';
import Community from './pages/Community';
import Thread from './pages/Thread';
import ThreadNew from './pages/ThreadNew';
import Gallery from './pages/Gallery';
import About from './pages/About';
import Project from './pages/Project';
import { Login, Join, Forgot } from './pages/Auth';
import Account from './pages/Account';
import Person from './pages/Person';
import Moderation from './pages/Moderation';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="resources" element={<Resources />} />
        <Route path="resources/new" element={<ResourceNew />} />
        <Route path="resources/:id" element={<ResourceDetail />} />
        <Route path="guide" element={<Guide />} />
        <Route path="guide/:slug" element={<GuideChapter />} />
        <Route path="cases/:slug" element={<CaseStudy />} />
        <Route path="tools" element={<Tools />} />
        <Route path="tools/new" element={<ToolNew />} />
        <Route path="tools/:id" element={<ToolDetail />} />
        <Route path="community" element={<Community />} />
        <Route path="community/new" element={<ThreadNew />} />
        <Route path="community/:id" element={<Thread />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="project" element={<Project />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="join" element={<Join />} />
        <Route path="forgot" element={<Forgot />} />
        <Route path="account" element={<Account />} />
        <Route path="people/:id" element={<Person />} />
        <Route path="moderation" element={<Moderation />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
