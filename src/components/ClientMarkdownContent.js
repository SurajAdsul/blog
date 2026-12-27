'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import dynamic from 'next/dynamic';

const CodeBlock = dynamic(() => import('./CodeBlock'), {
  ssr: false
});

const ClientMarkdownContent = ({ content, diagrams = {} }) => {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ node, children, ...props }) {
            const code = children?.props;
            const diagram =
              code?.className === 'language-mermaid' ? diagrams[String(code.children).trim()] : undefined;
            if (diagram) {
              return <figure className="diagram" dangerouslySetInnerHTML={{ __html: diagram }} />;
            }
            return <pre {...props}>{children}</pre>;
          },
          code({ inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isCodeBlock = String(children).includes('\n');
            
            if (!isCodeBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }

            return (
              <CodeBlock className={className} {...props}>
                {String(children).replace(/\n$/, '')}
              </CodeBlock>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default ClientMarkdownContent; 