import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export type AlertEmailProps = {
  title: string;
  body: string;
  ctaUrl?: string;
  ctaLabel?: string;
};

/**
 * Transactional alert email template (P16).
 * @param props
 */
export function AlertEmail(props: AlertEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{props.title}</Preview>
      <Body>
        <Container style={{ maxWidth: '560px', margin: '0 auto', padding: '24px' }}>
          <Heading style={{ fontSize: '24px', margin: '0 0 12px' }}>
            {props.title}
          </Heading>

          <Section>
            <Text style={{ fontSize: '14px', lineHeight: '20px' }}>{props.body}</Text>
          </Section>

          {props.ctaUrl
            ? (
                <Section>
                  <Link
                    href={props.ctaUrl}
                    style={{ color: '#2563eb', textDecoration: 'underline' }}
                  >
                    {props.ctaLabel ?? 'View details'}
                  </Link>
                </Section>
              )
            : null}

          <Section>
            <Text style={{ fontSize: '12px', color: '#6b7280' }}>
              You received this email because you enabled alerts on TradeCS2.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
