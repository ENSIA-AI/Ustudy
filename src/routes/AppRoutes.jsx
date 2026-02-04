import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import CommunityForm from '../components/forums/community/CommunityForm';
import CommunityPost from '../components/forums/post/CommunityPost';
import CommunityPostList from '../components/forums/post/CommunityPostList';
import SinglePostPage from '../pages/forums/SinglePostPage';
import singlePostLoader from '../loaders/forums/singlePostLoader';
import TrendingPage from '../pages/forums/TrendingPage';
import CommunityPage from '../pages/forums/CommunityPage';
import communityPageLoader from "../loaders/forums/demoCommunityPageLoader";
import GroupsPage from '../pages/groups/GroupsPage';
import Events from '../components/event/Events';
import EventDetail from '../pages/events/EventDetail';
import Landing from '../components/landing/landing';
import ProfilePage from '../pages/profile/ProfilePage';
import CoursesPage from '../pages/courses/CoursesPage';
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
        element: <GroupsPage/>,
      },
      {
        path: "/events",
        element: <Events/>,
      },
      {
        path: "/events/:eventId",
        element: <EventDetail/>,
      },
      {
        path: "/profile",
        element: <ProfilePage/>
      },
      {
        path: "/forums",
        element: <TrendingPage/>
      },
      {
        path: "/forums/new",
        element: <CommunityForm/>
      },
      {
        path: "/forums/:communityName",
        element: <CommunityPage/>,
        loader: communityPageLoader,
      },
      {
        path: "/forums/posts/:postId",
        element: <SinglePostPage/>,
        loader: singlePostLoader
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