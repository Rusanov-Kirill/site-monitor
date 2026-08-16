import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import SiteList from './components/SiteList';
import SiteDetail from './components/SiteDetail';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<SiteList />} />
          <Route path="/site/:id" element={<SiteDetail />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}