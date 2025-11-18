import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import singlePostLoader from '../loaders/forums/singlePostLoader'
import CommunityPage from '../pages/forums/CommunityPage';
import communityPageLoader from "../loaders/forums/demoCommunityPageLoader";
import GroupsPage from '../pages/groups/GroupsPage';
import Events from '../components/event/Events'
import TrendingPage from '../pages/forums/TrendingPage';
import CoursesPage from '../pages/courses/CoursesPage';

import SinglePostPage from '../pages/forums/SinglePostPage';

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
        path: "/groups/:userId",
        element: <GroupsPage/>,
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
        path: "/courses",
        element: <CoursesPage/>,
      },
      {
      },     
      {
        path:'/forums',
        element: <TrendingPage/>
      },
      {
        path: "/forums/:communityName",
        element: <CommunityPage/>,
        loader: communityPageLoader,
      },
      {
        path: "/forums/posts/:postId",
        element: <SinglePostPage/>,
        loader: singlePostLoader,
      },
  
      {
        path: "*",
        element: <ErrorPage/>
      }
    ]
  }
]
)

export default function AppRoutes(){
  return <RouterProvider router={router}/>
}