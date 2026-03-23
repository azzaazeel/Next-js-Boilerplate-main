type SkinSeoContentProps = {
  seo:
    | {
      title: string | null;
      intro: string | null;
      mdxBody: string | null;
    }
    | null
    | undefined;
};

export function SkinSeoContent(props: SkinSeoContentProps) {
  if (!props.seo) {
    return null;
  }

  const title = props.seo.title;

  if (!title && !props.seo.intro && !props.seo.mdxBody) {
    return null;
  }

  return (
    <section className="prose max-w-none">
      {title ? <h2>{title}</h2> : null}
      {props.seo.intro ? <p>{props.seo.intro}</p> : null}
      {props.seo.mdxBody ? <div>{props.seo.mdxBody}</div> : null}
    </section>
  );
}
