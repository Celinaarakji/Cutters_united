export type TeamMember = {
  name: string
  email: string
  linkedIn?: string
  github?: string
}

// In the same left-to-right order as the team photo.
export const team: TeamMember[] = [
  { name: 'Chimdi Okudo', email: 'cokud075@uottawa.ca' },
  { name: 'Andrew Dudley', email: 'adudl062@uottawa.ca' },
  { name: 'Bethany Ghide', email: 'bghid038@uottawa.ca' },
  {
    name: 'Celina Arakji',
    email: 'carak092@uottawa.ca',
    linkedIn: 'https://ca.linkedin.com/in/celinaarakji',
    github: 'https://github.com/Celinaarakji',
  },
  { name: 'Ben Fontana', email: 'bfont056@uottawa.ca' },
]
