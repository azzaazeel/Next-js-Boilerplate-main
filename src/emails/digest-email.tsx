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

export type DigestEmailItem = {
  title: string;
  description?: string;
  href?: string;
};

export type DigestEmailProps = {
  heading: string;
  intro?: string;
  sections: {
    title: string;
    items: DigestEmailItem[];
  }[];
};

/**
 * Digest email template (P16).
 * @param props
 */
export function DigestEmail(props: DigestEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{props.heading}</Preview>
      <Body>
        <Container style={{ maxWidth: '560px', margin: '0 auto', padding: '24px' }}>
          <Heading style={{ fontSize: '24px', margin: '0 0 12px' }}>
            {props.heading}
          </Heading>

          {props.intro
            ? (
                <Section>
                  <Text style={{ fontSize: '14px', lineHeight: '20px' }}>{props.intro}</Text>
                </Section>
              )
            : null}

          {props.sections.map(section => (
            <Section key={section.title}>
              <Heading as="h2" style={{ fontSize: '16px', margin: '16px 0 8px' }}>
                {section.title}
              </Heading>

              {section.items.map(item => (
                <Section key={`${section.title}-${item.title}`}>
                  <Text style={{ fontSize: '14px', lineHeight: '20px', marginBottom: '4px' }}>
                    {item.title}
                  </Text>
                  {item.description
                    ? (
                        <Text style={{ fontSize: '12px', color: '#6b7280', lineHeight: '18px' }}>
                          {item.description}
                        </Text>
                      )
                    : null}
                  {item.href
                    ? (
                        <Link
                          href={item.href}
                          style={{ color: '#2563eb', textDecoration: 'underline' }}
                        >
                          View details
                        </Link>
                      )
                    : null}
                </Section>
              ))}
            </Section>
          ))}
        </Container>
      </Body>
    </Html>
  );
}
