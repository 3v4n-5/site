type Props = {
  id: string
  title?: string
  vertical?: boolean
}

export default function YouTube({ id, title = 'YouTube video', vertical = false }: Props) {
  return (
    <div className={vertical ? 'my-6 mx-auto w-full max-w-[360px]' : 'my-6 w-full'}>
      <iframe
        title={title}
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
        className={`block w-full border border-white/10 bg-black ${vertical ? 'aspect-[9/16]' : 'aspect-video'}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  )
}
