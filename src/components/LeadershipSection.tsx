import { Phone } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { TEAM_MEMBERS } from '../data/site';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { Reveal } from './MotionPrimitives';

interface LeadershipSectionProps {
  dark?: boolean;
}

export function LeadershipSection({ dark = false }: LeadershipSectionProps) {
  return (
    <div className="grid-2">
      {TEAM_MEMBERS.map((member, idx) => (
        <Reveal key={member.name} delay={idx * 0.08}>
          <article className={`${dark ? 'card-dark' : 'card-light'} team-card`}>
            <div className="team-card-top">
              <div className="team-avatar-wrap">
                <img
                  src={member.image}
                  alt={`${member.name} — ${member.role}`}
                  className="team-avatar"
                  loading="lazy"
                />
              </div>
              <div>
                <span className="category-badge">{member.role}</span>
                <h3
                  className="team-name"
                  style={{ color: dark ? '#ffffff' : 'var(--text-primary)' }}
                >
                  {member.name}
                </h3>
                <a
                  href={`tel:+${member.phoneDigits}`}
                  className="team-phone"
                  style={{ color: dark ? '#94a3b8' : 'var(--text-muted)' }}
                >
                  <Phone size={14} /> {member.phoneDisplay}
                </a>
              </div>
            </div>

            <p
              className="team-bio"
              style={{ color: dark ? '#cbd5e1' : 'var(--text-muted)' }}
            >
              {member.bio}
            </p>

            <div className="team-actions">
              <a
                href={buildWhatsAppUrl(member.whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                style={{ padding: '9px 16px', fontSize: '0.84rem' }}
              >
                <WhatsAppIcon size={15} /> Message {member.name.split(' ')[0]}
              </a>
              <a
                href={`tel:+${member.phoneDigits}`}
                className={`btn ${dark ? 'btn-ghost-dark' : 'btn-ghost-light'}`}
                style={{ padding: '9px 16px', fontSize: '0.84rem' }}
              >
                <Phone size={15} /> Call
              </a>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
