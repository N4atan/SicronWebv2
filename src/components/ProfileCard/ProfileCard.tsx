import Card from '../Card/Card';
import './ProfileCard.css';

type Props = {
    src?: string;
    name: string;
    tags?: string[];
}

/** Cabeçalho do perfil público da ONG. Sem foto, mostra a inicial do nome. */
export default function ProfileCard({ src, name, tags }: Props) {
    return (
        <Card className="card-section profile-card-container">
            <div className='container-img-profile'>
                {src ? (
                    <img src={src} alt={name} />
                ) : (
                    <div className="profile-initial" aria-hidden="true">{name.charAt(0).toUpperCase()}</div>
                )}
            </div>

            <div className='container-info-profile'>
                <h1>{name}</h1>
                <div>
                    {tags?.map(tag => (
                        <span className='tags-profile' key={tag}>{tag}</span>
                    ))}
                </div>
            </div>
        </Card>
    )
}
