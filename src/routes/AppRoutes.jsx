import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import CommunityForm from '../components/forums/community/CommunityForm';
import CommunityPost from '../components/forums/post/CommunityPost';
import CommunityPostList from '../components/forums/post/CommunityPostList';
import {communityPostLoader} from '../loaders/forums/demoCommunityPostLoader';
import communityPostListLoader from "../loaders/forums/demoCommunityPostListLoader";
import CommunityPage from '../pages/forums/CommunityPage';
import communityPageLoader from "../loaders/forums/demoCommunityPageLoader";
import GroupsPage from '../pages/groups/GroupsPage';
import Events from '../components/event/Events'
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
        path: "/groups",
        element: <GroupsPage/>,
      },
      {
        path: "/events",
        element: <Events/>,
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
        element: <CommunityPost/>,
        loader: communityPostLoader,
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