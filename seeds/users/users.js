// Dummy user data with their groups
// Each user has their own groups data that persists

export const users = {
  user1: {
    id: 'user1',
    name: 'User 1',
    groups: [
      {
        id: 1,
        members: [
          { name: 'Sarah Chen', id: 1 },
          { name: 'User 1', id: 'user1' }
        ],
        image: '/group-1-image.jpg',
        size: 25,
        title: 'AI/ML Study Circle',
        description: 'Weekly meetups to discuss machine learning papers, work on projects, and prepare for interviews. All skill levels welcome!',
        location: 'Stanford University',
        schedule: { 
          days: ['Tuesday', 'Thursday'], 
          time: '7-9 PM' 
        },
        skillLevel: 'Intermediate',
        tags: ['Machine Learning', 'Python', 'TensorFlow'],
        organizer: { 
          name: 'Sarah Chen', 
          rating: 4.0,
          id: 1
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example1',
        deployed: true,
        joinRequests: []
      },
      {
        id: 2,
        members: [
          { name: 'Mike Rodriguez', id: 2 }
        ],
        image: '/group-2-image.jpg',
        size: 20,
        title: 'Web Development Bootcamp',
        description: 'Learn modern web development with React, Node.js, and MongoDB.',
        location: 'Downtown Tech Hub',
        schedule: { 
          days: ['Monday', 'Wednesday', 'Friday'], 
          time: '6-8 PM' 
        },
        skillLevel: 'Beginner',
        tags: ['React', 'JavaScript', 'Node.js'],
        organizer: { 
          name: 'Mike Rodriguez', 
          rating: 4.5,
          id: 2
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example2',
        deployed: true,
        joinRequests: []
      },
      {
        id: 3,
        members: [
          { name: 'Dr. Anna Kim', id: 3 }
        ],
        image: '/group-3-image.jpg',
        size: 30,
        title: 'Data Science Advanced',
        description: 'Advanced topics in data science and machine learning.',
        location: 'Research Institute',
        schedule: { 
          days: ['Saturday'], 
          time: '10 AM-12 PM' 
        },
        skillLevel: 'Advanced',
        tags: ['Python', 'PyTorch', 'Data Analysis'],
        organizer: { 
          name: 'Dr. Anna Kim', 
          rating: 4.8,
          id: 3
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example3',
        deployed: true,
        joinRequests: []
      }
    ]
  },
  user2: {
    id: 'user2',
    name: 'User 2',
    groups: [
      {
        id: 1,
        members: [
          { name: 'Sarah Chen', id: 1 }
        ],
        image: '/group-1-image.jpg',
        size: 25,
        title: 'AI/ML Study Circle',
        description: 'Weekly meetups to discuss machine learning papers, work on projects, and prepare for interviews. All skill levels welcome!',
        location: 'Stanford University',
        schedule: { 
          days: ['Tuesday', 'Thursday'], 
          time: '7-9 PM' 
        },
        skillLevel: 'Intermediate',
        tags: ['Machine Learning', 'Python', 'TensorFlow'],
        organizer: { 
          name: 'Sarah Chen', 
          rating: 4.0,
          id: 1
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example1',
        deployed: true,
        joinRequests: []
      },
      {
        id: 2,
        members: [
          { name: 'Mike Rodriguez', id: 2 },
          { name: 'User 2', id: 'user2' }
        ],
        image: '/group-2-image.jpg',
        size: 20,
        title: 'Web Development Bootcamp',
        description: 'Learn modern web development with React, Node.js, and MongoDB.',
        location: 'Downtown Tech Hub',
        schedule: { 
          days: ['Monday', 'Wednesday', 'Friday'], 
          time: '6-8 PM' 
        },
        skillLevel: 'Beginner',
        tags: ['React', 'JavaScript', 'Node.js'],
        organizer: { 
          name: 'Mike Rodriguez', 
          rating: 4.5,
          id: 2
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example2',
        deployed: true,
        joinRequests: []
      },
      {
        id: 3,
        members: [
          { name: 'Dr. Anna Kim', id: 3 }
        ],
        image: '/group-3-image.jpg',
        size: 30,
        title: 'Data Science Advanced',
        description: 'Advanced topics in data science and machine learning.',
        location: 'Research Institute',
        schedule: { 
          days: ['Saturday'], 
          time: '10 AM-12 PM' 
        },
        skillLevel: 'Advanced',
        tags: ['Python', 'PyTorch', 'Data Analysis'],
        organizer: { 
          name: 'Dr. Anna Kim', 
          rating: 4.8,
          id: 3
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example3',
        deployed: true,
        joinRequests: []
      }
    ]
  },
  user3: {
    id: 'user3',
    name: 'User 3',
    groups: [
      {
        id: 1,
        members: [
          { name: 'Sarah Chen', id: 1 }
        ],
        image: '/group-1-image.jpg',
        size: 25,
        title: 'AI/ML Study Circle',
        description: 'Weekly meetups to discuss machine learning papers, work on projects, and prepare for interviews. All skill levels welcome!',
        location: 'Stanford University',
        schedule: { 
          days: ['Tuesday', 'Thursday'], 
          time: '7-9 PM' 
        },
        skillLevel: 'Intermediate',
        tags: ['Machine Learning', 'Python', 'TensorFlow'],
        organizer: { 
          name: 'Sarah Chen', 
          rating: 4.0,
          id: 1
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example1',
        deployed: true,
        joinRequests: []
      },
      {
        id: 2,
        members: [
          { name: 'Mike Rodriguez', id: 2 }
        ],
        image: '/group-2-image.jpg',
        size: 20,
        title: 'Web Development Bootcamp',
        description: 'Learn modern web development with React, Node.js, and MongoDB.',
        location: 'Downtown Tech Hub',
        schedule: { 
          days: ['Monday', 'Wednesday', 'Friday'], 
          time: '6-8 PM' 
        },
        skillLevel: 'Beginner',
        tags: ['React', 'JavaScript', 'Node.js'],
        organizer: { 
          name: 'Mike Rodriguez', 
          rating: 4.5,
          id: 2
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example2',
        deployed: true,
        joinRequests: []
      },
      {
        id: 3,
        members: [
          { name: 'Dr. Anna Kim', id: 3 },
          { name: 'User 3', id: 'user3' }
        ],
        image: '/group-3-image.jpg',
        size: 30,
        title: 'Data Science Advanced',
        description: 'Advanced topics in data science and machine learning.',
        location: 'Research Institute',
        schedule: { 
          days: ['Saturday'], 
          time: '10 AM-12 PM' 
        },
        skillLevel: 'Advanced',
        tags: ['Python', 'PyTorch', 'Data Analysis'],
        organizer: { 
          name: 'Dr. Anna Kim', 
          rating: 4.8,
          id: 3
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example3',
        deployed: true,
        joinRequests: []
      }
    ]
  }
};

// Get user data by userId
export const getUser = (userId) => {
  return users[userId] || null;
};

// Get all users
export const getAllUsers = () => {
  return Object.values(users);
};

