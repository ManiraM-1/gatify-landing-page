import type { ReactNode } from 'react'

interface Props {
  id: string
  title: string
  lead?: string
  first?: boolean
  picture: ReactNode
  children: ReactNode
}

export function Scene({ id, title, lead, first = false, picture, children }: Props) {
  const Title = first ? 'h1' : 'h2'
  return (
    <section className="m-scene" id={id} data-scene={id}>
      <div className="m-picture">{picture}</div>
      <div className="m-copy">
        <Title>{title}</Title>
        {lead && <p>{lead}</p>}
      </div>
      <div className="m-card-place">{children}</div>
    </section>
  )
}
