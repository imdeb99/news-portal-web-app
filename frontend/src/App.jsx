import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ArticleDetail from './pages/ArticleDetail';
import CategoryPage from './pages/CategoryPage';
import Profile from './pages/Profile';
import TagPage from './pages/TagPage';
import SearchPage from './pages/SearchPage';
import LatestNews from './pages/LatestNews';
import AdminLayout from './components/AdminLayout';
import DashboardHome from './pages/admin/DashboardHome';
import ArticleList from './pages/admin/ArticleList';
import ArticleForm from './pages/admin/ArticleForm';
import UserList from './pages/admin/UserList';
import CategoryList from './pages/admin/CategoryList';
import TagList from './pages/admin/TagList';
import CommentList from './pages/admin/CommentList';
import NewsletterManager from './pages/admin/NewsletterManager';
import Settings from './pages/admin/Settings';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="profile" element={<Profile />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="latest" element={<LatestNews />} />
        <Route path="articles/:id" element={<ArticleDetail />} />
        <Route path="category/:slug" element={<CategoryPage />} />
        <Route path="tag/:slug" element={<TagPage />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardHome />} />
        <Route path="articles" element={<ArticleList />} />
        <Route path="articles/create" element={<ArticleForm />} />
        <Route path="articles/edit/:id" element={<ArticleForm />} />
        <Route path="users" element={<UserList />} />
        <Route path="categories" element={<CategoryList />} />
        <Route path="tags" element={<TagList />} />
        <Route path="comments" element={<CommentList />} />
        <Route path="newsletter" element={<NewsletterManager />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
