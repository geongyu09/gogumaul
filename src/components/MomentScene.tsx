import { grad, photoFor, type Moment } from '../data'

interface Props {
  moment: Moment
  index: number
  active: boolean
}

export default function MomentScene({ moment, index, active }: Props) {
  const photo = photoFor(moment)
  return (
    <section className={`scene moment${active ? ' active' : ''}`}>
      {photo ? (
        <img className="moment-photo" src={photo} alt={moment.text} />
      ) : (
        <div className="moment-photo" style={{ background: grad(index * 3 + 1) }}>
          여기에 실제 사진이 들어갑니다
        </div>
      )}
      <figcaption className="moment-caption">
        <em>{moment.date}</em>
        <p>{moment.text}</p>
      </figcaption>
    </section>
  )
}
