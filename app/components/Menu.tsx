'use client'

import { PANEL_IDS } from '../types/portfolio'
import type { PanelId, PortfolioData } from '../types/portfolio'

type MenuProps = {
    onClose: () => void
    onQuemSou: () => void
    onProjetos: () => void
    onContatos: () => void
    onCertificados: () => void
    onExtensao: () => void
    onPainel: (id: PanelId) => void
    panels: PortfolioData['panels']
    hasExtension: boolean
}

export default function Menu ({
    onClose,
    onQuemSou,
    onProjetos,
    onContatos,
    onCertificados,
    onExtensao,
    onPainel,
    panels,
    hasExtension,
}: MenuProps) {
    
    return (
        <menu
            id="menu-opcoes"
            className="menu-botoes nx fixed left-1/2 top-1/2 z-50 grid max-h-[78dvh] w-[92vw] -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-3 overflow-y-auto rounded-2xl p-4 md:w-[70vw]"
        >
            <button type="button" className="botao-voltar col-span-2" onClick={onClose}>Voltar</button>
            <button type="button" onClick={onQuemSou}>QUEM SOU</button>
            <button type="button" onClick={onProjetos}>PROJETOS</button>
            <button type="button" onClick={onContatos}>CONTATO</button>
            <button type="button" onClick={onCertificados}>CERTIFICADOS</button>
            {hasExtension && <button type="button" onClick={onExtensao}>EXTENSÃO</button>}
            {PANEL_IDS.map((id) => (
                <button type="button" key={id} onClick={() => onPainel(id)}>
                    {panels[id].title}
                </button>
            ))}
        </menu>
    )
}
