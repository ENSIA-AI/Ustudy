import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import CommunityForm from '../components/forums/community/CommunityForm';
import CommunityPost from '../components/forums/post/CommunityPost';
import CommunityPostList from '../components/forums/post/CommunityPostList';
import SinglePostPage from '../pages/forums/SinglePostPage';
import singlePostLoader from '../loaders/forums/singlePostLoader';
import TrendingPage from '../pages/forums/TrendingPage';
import CommunityPage from '../pages/forums/CommunityPage';
import communityPageLoader from "../loaders/forums/communityPageLoader";
import GroupsPage from '../pages/groups/GroupsPage';
import Events from '../components/event/Events';
import EventDetail from '../pages/events/EventDetail';
import Landing from '../components/landing/landing';
import ProfilePage from '../pages/profile/ProfilePage';
<<<<<<< HEAD:src/routes/AppRoutes.jsx
import CoursesPage from '../pages/courses/CoursesPage';
=======
import ProtectedRoute from '../components/auth/ProtectedRoute';
import CoursesPage from '../pages/courses/CoursesPage';

>>>>>>> 284f1cc68e2c59d5bd0a36c102e2edf2b9a843f8:frontend/src/routes/AppRoutes.jsx
function ErrorPage(){
  return(
    <>
    <h1 style={{color: "yellow", fontSize: "48px"}}>Error</h1>
    </>
  )
}
const router = createBrowserRouter([
  {
    element: <Layout/>,
    errorElement: <ErrorPage/>,
    children: [
      {
        path: "/",
        element: <Landing/>
      },
      {
        path: "/groups",
        element: (
          <ProtectedRoute>
            <GroupsPage/>
          </ProtectedRoute>
        ),
      },
       {
        path: "/groups/:userId",
        element: (
            <GroupsPage/>
        ),
      },
      {
        path: "/events",
        element: (
          <ProtectedRoute>
            <Events/>
          </ProtectedRoute>
        ),
      },
      {
        path: "/events/:eventId",
        element: (
          <ProtectedRoute>
            <EventDetail/>
          </ProtectedRoute>
        ),
      },
      {
        path: "/profile",
        element: (
          <ProtectedRoute>
            <ProfilePage/>
          </ProtectedRoute>
        )
      },
      {
        path: "/forums",
        element: (
          <ProtectedRoute>
            <TrendingPage/>
          </ProtectedRoute>
        )
      },
      {
        path: "/forums/new",
        element: (
          <ProtectedRoute>
            <CommunityForm/>
          </ProtectedRoute>
        )
      },
      {
        path: "/forums/:communityName",
        element: (
          <ProtectedRoute>
            <CommunityPage/>
          </ProtectedRoute>
        ),
        loader: communityPageLoader,
      },
      {
        path: "/forums/posts/:postId",
        element: (
          <ProtectedRoute>
            <SinglePostPage/>
          </ProtectedRoute>
        ),
        loader: singlePostLoader
      },

      {
        path:"/courses",
        element: (
          <ProtectedRoute>
            <CoursesPage/>
          </ProtectedRoute>
        )
        
      },
      
      {
        path: "/landing",
        element: <Landing/>
      },
      {
        path: "/courses",
        element: <CoursesPage/>
      },
      {
        path: "*",
        element: <ErrorPage/>
      },
        ]
  }
]
)

export default function AppRoutes(){
  return <RouterProvider router={router}/>
}