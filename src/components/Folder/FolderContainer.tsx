import React, { useState, useCallback, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { documentsData, DocumentData } from '../../data/documents';
import './FolderColors.css';
import './FolderTypography.css';
import './FolderTexture.css';
import './FolderMicroPolish.css';
import './FolderLayout.css';

interface FolderState {
  folderState: 'closed' | 'opening' | 'open';
  currentPageIndex: number;
  totalDocuments: number;
  threadState: 'idle' | 'invited' | 'tension' | 'relaxed';
  isTransitioning: boolean;
  hasSeenInvitation: boolean;
}

interface FolderContainerProps {
  documents?: DocumentData[];
}

const FolderContainer: React.FC<FolderContainerProps> = ({ documents = documentsData }) => {
  const [state, setState] = useState<FolderState>({
    folderState: 'closed',
    currentPageIndex: 0,
    totalDocuments: documents.length,
    threadState: 'idle',
    isTransitioning: false,
    hasSeenInvitation: false,
  });

  const handleThreadClick = useCallback(() => {
    if (state.folderState !== 'closed' || state.isTransitioning) return;

    setState(prev => ({
      ...prev,
      folderState: 'opening',
      isTransitioning: true,
      threadState: 'tension',
    }));
    
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        folderState: 'open',
        isTransitioning: false,
        threadState: 'relaxed',
      }));
    }, 1200);
  }, [state.folderState, state.isTransitioning]);

  const handlePageTurn = useCallback(() => {
    if (state.folderState !== 'open' || state.isTransitioning || state.currentPageIndex >= state.totalDocuments - 1) return;

    setState(prev => ({
      ...prev,
      isTransitioning: true,
      currentPageIndex: prev.currentPageIndex + 1,
    }));
    
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        isTransitioning: false,
      }));
    }, 2100);
  }, [state.folderState, state.isTransitioning, state.currentPageIndex, state.totalDocuments]);

  return (
    <div className="folder-container">
      <FolderCovers 
        folderState={state.folderState}
      />
      
      <ThreadButton 
        threadState={state.threadState}
        folderState={state.folderState}
        hasSeenInvitation={state.hasSeenInvitation}
        onThreadClick={handleThreadClick}
      />
      
      <DocumentStack 
        folderState={state.folderState}
        currentPageIndex={state.currentPageIndex}
        totalDocuments={state.totalDocuments}
        documents={documents}
        isTransitioning={state.isTransitioning}
        onPageTurn={handlePageTurn}
      />
    </div>
  );
};

interface FolderCoversProps {
  folderState: 'closed' | 'opening' | 'open';
}

const FolderCovers: React.FC<FolderCoversProps> = ({ folderState }) => {
  const leftCoverRef = useRef<HTMLDivElement>(null);
  const rightCoverRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    if (folderState === 'opening' && leftCoverRef.current && rightCoverRef.current) {
      timelineRef.current = gsap.timeline({
        onComplete: () => {
          timelineRef.current = null;
        }
      });
      
      timelineRef.current
        .set(leftCoverRef.current, { transformPerspective: 1000 })
        .set(rightCoverRef.current, { transformPerspective: 1000 })
        .to(leftCoverRef.current, {
          rotationY: -120,
          duration: 1.2,
          ease: 'power2.inOut',
          transformOrigin: 'left center',
        })
        .to(rightCoverRef.current, {
          rotationY: 120,
          duration: 1.2,
          ease: 'power2.inOut',
          transformOrigin: 'right center',
        }, 0);
    }
  }, [folderState]);

  return (
    <div className="folder-covers">
      <div ref={leftCoverRef} className="cover-left" />
      <div ref={rightCoverRef} className="cover-right" />
    </div>
  );
};

interface ThreadButtonProps {
  threadState: 'idle' | 'invited' | 'tension' | 'relaxed';
  folderState: 'closed' | 'opening' | 'open';
  hasSeenInvitation: boolean;
  onThreadClick: () => void;
}

const ThreadButton: React.FC<ThreadButtonProps> = ({
  threadState,
  folderState,
  hasSeenInvitation,
  onThreadClick,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const invitationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    if (!hasSeenInvitation && folderState === 'closed' && buttonRef.current) {
      invitationTimeoutRef.current = setTimeout(() => {
        if (buttonRef.current) {
          timelineRef.current = gsap.timeline({
            onComplete: () => {
              // Note: hasSeenInvitation is handled by parent component state
              timelineRef.current = null;
            }
          });
          
          timelineRef.current
            .to(buttonRef.current, {
              y: -3,
              duration: 0.3,
              ease: 'power2.out',
            })
            .to(buttonRef.current, {
              y: 0,
              duration: 0.3,
              ease: 'power2.in',
            });
        }
      }, 800);
    }

    return () => {
      if (invitationTimeoutRef.current) {
        clearTimeout(invitationTimeoutRef.current);
      }
    };
  }, [hasSeenInvitation, folderState]);

  useEffect(() => {
    if (threadState === 'tension' && buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: 1.1,
        duration: 0.2,
        ease: 'power2.out',
      });
    } else if (threadState === 'relaxed' && buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: 1,
        duration: 0.3,
        ease: 'power2.inOut',
      });
    }
  }, [threadState]);

  return (
    <button 
      ref={buttonRef}
      className="thread-button"
      onClick={onThreadClick}
      disabled={folderState !== 'closed'}
      aria-label="Open folder"
    >
      <span className="label">Open</span>
    </button>
  );
};

interface DocumentStackProps {
  folderState: 'closed' | 'opening' | 'open';
  currentPageIndex: number;
  totalDocuments: number;
  documents: DocumentData[];
  isTransitioning: boolean;
  onPageTurn: () => void;
}

const DocumentStack: React.FC<DocumentStackProps> = ({
  folderState,
  currentPageIndex,
  totalDocuments,
  documents,
  isTransitioning,
  onPageTurn,
}) => {
  if (folderState !== 'open') return null;

  return (
    <div className="document-stack">
      {documents.map((document, index) => (
        <DocumentPage
          key={index}
          documentData={document}
          documentIndex={index}
          isActive={index === currentPageIndex}
          isBelow={index < currentPageIndex}
          isAbove={index > currentPageIndex}
          isTransitioning={isTransitioning}
          onPageTurn={onPageTurn}
        />
      ))}
    </div>
  );
};

interface DocumentPageProps {
  documentData: DocumentData;
  documentIndex: number;
  isActive: boolean;
  isBelow: boolean;
  isAbove: boolean;
  isTransitioning: boolean;
  onPageTurn: () => void;
}

const DocumentPage: React.FC<DocumentPageProps> = ({
  documentData,
  documentIndex,
  isActive,
  isBelow,
  isAbove,
  isTransitioning,
  onPageTurn,
}) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleTopEdgeClick = useCallback(() => {
    if (!isActive || isTransitioning) return;

    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    if (pageRef.current) {
      timelineRef.current = gsap.timeline({
        onComplete: () => {
          setTimeout(() => {
            timelineRef.current = null;
          }, 300);
        }
      });
      
      timelineRef.current
        .set(pageRef.current, { transformPerspective: 1000 })
        .to(pageRef.current, {
          rotationY: 180,
          duration: 1.8,
          ease: 'power2.inOut',
          transformOrigin: 'right center',
        })
        .to(pageRef.current, {
          y: 2,
          duration: 0.15,
          ease: 'power2.out',
        })
        .to(pageRef.current, {
          y: 0,
          duration: 0.15,
          ease: 'power2.in',
        });
    }

    onPageTurn();
  }, [isActive, isTransitioning, onPageTurn]);

  useEffect(() => {
    if (!isActive && timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
  }, [isActive]);

  return (
    <div 
      ref={pageRef}
      className={`document-page ${isActive ? 'isActive' : ''} ${isBelow ? 'isBelow' : ''} ${isAbove ? 'isAbove' : ''}`}
    >
      <div 
        className="top-edge-interaction"
        onClick={handleTopEdgeClick}
        tabIndex={isActive && !isTransitioning ? 0 : -1}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTopEdgeClick();
          }
        }}
      />
      
      <div className="document-content">
        <div className="name">{documentData.name}</div>
        
        {documentData.sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="document-section">
            <div className="section-label">{section.label}</div>
            {section.type === 'metadata' ? (
              <div className="metadata">{section.content}</div>
            ) : (
              <p>{section.content}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FolderContainer;