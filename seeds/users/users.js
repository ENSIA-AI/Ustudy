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
      },
      {
        id: 4,
        members: [
          { name: 'Lena Ortiz', id: 4 }
        ],
        image: '/group-4-image.jpg',
        size: 18,
        title: 'Cloud Infrastructure Guild',
        description: 'Hands-on labs to master AWS, Azure, and GCP architectures together.',
        location: 'AWS Loft San Francisco',
        schedule: {
          days: ['Monday', 'Thursday'],
          time: '5-7 PM'
        },
        skillLevel: 'Intermediate',
        tags: ['Cloud', 'AWS', 'DevOps'],
        organizer: {
          name: 'Lena Ortiz',
          rating: 4.6,
          id: 4
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example4',
        deployed: true,
        joinRequests: []
      },
      {
        id: 5,
        members: [
          { name: 'Noah Silva', id: 5 }
        ],
        image: '/group-5-image.jpg',
        size: 16,
        title: 'Mobile App Makers',
        description: 'Weekly sprint to build and ship React Native apps with live code reviews.',
        location: 'SoMa Startup Lab',
        schedule: {
          days: ['Wednesday'],
          time: '7-9 PM'
        },
        skillLevel: 'Intermediate',
        tags: ['React Native', 'Mobile', 'UI/UX'],
        organizer: {
          name: 'Noah Silva',
          rating: 4.4,
          id: 5
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example5',
        deployed: true,
        joinRequests: []
      },
      {
        id: 6,
        members: [
          { name: 'Priya Desai', id: 6 }
        ],
        image: '/group-6-image.jpg',
        size: 22,
        title: 'Generative AI Builders',
        description: 'Prototype LLM-powered apps, share prompts, and run hack nights.',
        location: 'AI Commons Berkeley',
        schedule: {
          days: ['Tuesday', 'Friday'],
          time: '8-10 PM'
        },
        skillLevel: 'Advanced',
        tags: ['AI', 'LLM', 'Prompt Engineering'],
        organizer: {
          name: 'Priya Desai',
          rating: 4.9,
          id: 6
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example6',
        deployed: true,
        joinRequests: []
      },
      {
        id: 7,
        members: [
          { name: 'Marcus Reed', id: 7 }
        ],
        image: '/group-7-image.jpg',
        size: 15,
        title: 'Fullstack Fridays',
        description: 'Pair programming sessions focused on TypeScript, GraphQL, and clean APIs.',
        location: 'Mission Workshop',
        schedule: {
          days: ['Friday'],
          time: '6-9 PM'
        },
        skillLevel: 'Intermediate',
        tags: ['Fullstack', 'TypeScript', 'GraphQL'],
        organizer: {
          name: 'Marcus Reed',
          rating: 4.3,
          id: 7
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example7',
        deployed: true,
        joinRequests: []
      },
      {
        id: 8,
        members: [
          { name: 'Isabella Nguyen', id: 8 }
        ],
        image: '/group-8-image.jpg',
        size: 20,
        title: 'Product Design Crit Club',
        description: 'Structured critiques, Figma live builds, and storytelling practice for designers.',
        location: 'Design District Studio',
        schedule: {
          days: ['Thursday'],
          time: '5-7 PM'
        },
        skillLevel: 'Beginner',
        tags: ['Design', 'Figma', 'UI/UX'],
        organizer: {
          name: 'Isabella Nguyen',
          rating: 4.2,
          id: 8
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example8',
        deployed: true,
        joinRequests: []
      },
      {
        id: 9,
        members: [
          { name: 'Ahmed Ali', id: 9 }
        ],
        image: '/group-9-image.jpg',
        size: 24,
        title: 'Cybersecurity Blue Team',
        description: 'Capture-the-flag drills, threat modeling sessions, and SOC tooling deep dives.',
        location: 'Security Ops Center',
        schedule: {
          days: ['Monday', 'Saturday'],
          time: '4-6 PM'
        },
        skillLevel: 'Advanced',
        tags: ['Security', 'CTF', 'Linux'],
        organizer: {
          name: 'Ahmed Ali',
          rating: 4.7,
          id: 9
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example9',
        deployed: true,
        joinRequests: []
      },
      {
        id: 10,
        members: [
          { name: 'Emily Park', id: 10 }
        ],
        image: '/group-10-image.jpg',
        size: 28,
        title: 'Women in Tech Mentorship',
        description: 'Mentorship circles, lightning talks, and interview drills for women in STEM.',
        location: 'WomenWhoCode HQ',
        schedule: {
          days: ['Wednesday'],
          time: '6-8 PM'
        },
        skillLevel: 'Beginner',
        tags: ['Mentorship', 'Career', 'Community'],
        organizer: {
          name: 'Emily Park',
          rating: 4.8,
          id: 10
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example10',
        deployed: true,
        joinRequests: []
      },
      {
        id: 11,
        members: [
          { name: 'Luca Moretti', id: 11 }
        ],
        image: '/group-11-image.jpg',
        size: 14,
        title: 'Game Dev Sprint',
        description: 'Unity and Unreal weekly sprint with art jams and playtesting night.',
        location: 'Indie Arcade',
        schedule: {
          days: ['Tuesday'],
          time: '7-10 PM'
        },
        skillLevel: 'Intermediate',
        tags: ['GameDev', 'Unity', 'Unreal'],
        organizer: {
          name: 'Luca Moretti',
          rating: 4.1,
          id: 11
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example11',
        deployed: true,
        joinRequests: []
      },
      {
        id: 12,
        members: [
          { name: 'Helena Costa', id: 12 }
        ],
        image: '/group-12-image.jpg',
        size: 18,
        title: 'Blockchain Builders',
        description: 'Smart contract dojo covering Solidity code reviews and audit practice.',
        location: 'Web3 Collective',
        schedule: {
          days: ['Sunday'],
          time: '3-5 PM'
        },
        skillLevel: 'Advanced',
        tags: ['Blockchain', 'Solidity', 'Web3'],
        organizer: {
          name: 'Helena Costa',
          rating: 4.5,
          id: 12
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example12',
        deployed: true,
        joinRequests: []
      },
      {
        id: 13,
        members: [
          { name: 'Jonah Patel', id: 13 }
        ],
        image: '/group-13-image.jpg',
        size: 26,
        title: 'Startup Founders Circle',
        description: 'Founder-only roundtables on fundraising, distribution, and team building.',
        location: 'Founders Cafe',
        schedule: {
          days: ['Thursday'],
          time: '8-10 AM'
        },
        skillLevel: 'Advanced',
        tags: ['Startups', 'Leadership', 'Pitching'],
        organizer: {
          name: 'Jonah Patel',
          rating: 4.9,
          id: 13
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example13',
        deployed: true,
        joinRequests: []
      },
      {
        id: 14,
        members: [
          { name: 'Maya Johnson', id: 14 }
        ],
        image: '/group-14-image.jpg',
        size: 12,
        title: 'AR/VR Playground',
        description: 'Experiment with XR hardware, build immersive prototypes, and demo monthly.',
        location: 'Immersive Lab',
        schedule: {
          days: ['Saturday'],
          time: '1-4 PM'
        },
        skillLevel: 'Intermediate',
        tags: ['AR', 'VR', '3D'],
        organizer: {
          name: 'Maya Johnson',
          rating: 4.4,
          id: 14
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example14',
        deployed: true,
        joinRequests: []
      },
      {
        id: 15,
        members: [
          { name: 'Ethan Brooks', id: 15 }
        ],
        image: '/group-15-image.jpg',
        size: 30,
        title: 'Data Viz Lab',
        description: 'Show-and-tell for dashboards, D3.js experiments, and storytelling workshops.',
        location: 'Civic Data Lab',
        schedule: {
          days: ['Sunday'],
          time: '11 AM-1 PM'
        },
        skillLevel: 'Beginner',
        tags: ['Data Viz', 'D3.js', 'Storytelling'],
        organizer: {
          name: 'Ethan Brooks',
          rating: 4.2,
          id: 15
        },
        status: 'Discover',
        discordLink: 'https://discord.gg/example15',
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

