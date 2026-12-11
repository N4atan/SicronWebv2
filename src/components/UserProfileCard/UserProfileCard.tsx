import Card from "../Card/Card";
import Button from "../Button/Button";

type Props = {
    name: string;
    src_img?: string;
    isMe?: boolean;
    onEdit?: () => void;
}

/** Avatar (foto ou inicial) e nome do usuário, com botão de editar no próprio perfil. */
export default function UserProfileCard({ name, src_img, isMe, onEdit }: Props) {
    return (
        <Card style={{ height: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
            <div
                className="container-avatar"
                style={{
                    backgroundColor: '#fafafa',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '150px',
                    width: '150px',
                    marginBottom: '1rem',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '1px solid rgba(0, 0, 0, 0.1)'
                }}
            >
                {src_img ? (
                    <img src={src_img} alt={`Foto de perfil de ${name}`} style={{ height: '100%', width: '100%', objectFit: 'cover' }} />
                ) : (
                    <span style={{ fontSize: '4rem' }} aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
                )}
            </div>

            <div className="container-about" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, textAlign: 'center', wordBreak: 'break-word' }}>
                    {name}
                </h2>

                {isMe && (
                    <Button text="Editar perfil" variant="secondary" onClick={onEdit} style={{ width: '100%' }} />
                )}
            </div>
        </Card>
    )
}
