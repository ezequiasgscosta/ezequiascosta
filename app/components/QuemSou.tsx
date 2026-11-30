type QuemSouProps = {
    fatos: string[]
    imagem: string
    texto: string
}

export default function QuemSou ({ fatos, imagem, texto }: QuemSouProps) {
    return (
        <section className="flex max-h-[76dvh] w-full items-center justify-center gap-4 overflow-y-auto px-4">
            <div className="quemsou max-w-[55%] text-left md:ml-10 md:mr-10 md:text-3xl">
                {fatos.map((fato, index) => <h1 key={`${index}-${fato}`}>{fato}</h1>)}
                <p className="mt-4 text-sm leading-relaxed md:text-lg">{texto}</p>
            </div>
            <div className="shrink-0">
                <img
                    src={imagem}
                    alt="Foto do perfil"
                    className="h-[240px] w-[120px] rounded-2xl object-cover md:h-[380px] md:w-[240px]"
                    />
            </div>
        </section>
    )
}
