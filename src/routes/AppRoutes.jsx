import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import CommunityForm from '../components/forums/community/CommunityForm';
import CommunityPost from '../components/forums/post/CommunityPost';
import {communityPostLoader} from '../loaders/forums/demoCommunityPostLoader';

function ErrorPage(){
  return(
    <>
    404 Error
    </>
  )
}
const router = createBrowserRouter([
  {
    element: <Layout/>,
    errorElement: <ErrorPage/>,
    children: [
      {
        path: "/forums/new",
        element: <CommunityForm/>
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