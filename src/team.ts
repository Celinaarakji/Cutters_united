export type TeamMember = {
  name?: string
  email: string
  linkedIn?: string
  github?: string
}

// In the same left-to-right order as the team photo.
export const team: TeamMember[] = [
  { email: 'cokud075@uottawa.ca' },
  { email: 'adudl062@uottawa.ca' },
  { email: 'bghid038@uottawa.ca' },
  {
    name: 'Celina Arakji',
    email: 'carak092@uottawa.ca',
    linkedIn: 'https://ca.linkedin.com/in/celinaarakji',
    github: 'https://github.com/Celinaarakji',
  },
  { email: 'bfont056@uottawa.ca' },
]
