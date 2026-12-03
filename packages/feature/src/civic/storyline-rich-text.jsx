import * as md from '@lexical/markdown'

import * as links from '@lexical/link'

import * as rich from '@lexical/rich-text'

import {ListPlugin} from '@lexical/react/LexicalListPlugin'

import {RichTextPlugin} from '@lexical/react/LexicalRichTextPlugin'

import {LexicalErrorBoundary} from '@lexical/react/LexicalErrorBoundary'

import MarkdownIt from 'markdown-it'

import {HistoryPlugin} from '@lexical/react/LexicalHistoryPlugin'

import {LinkPlugin} from '@lexical/react/LexicalLinkPlugin'

import * as code from '@lexical/code'

import * as selection from '@lexical/selection'

import {LexicalComposer} from '@lexical/react/LexicalComposer'

import * as lex from 'lexical'

import {ContentEditable} from '@lexical/react/LexicalContentEditable'

import {OnChangePlugin} from '@lexical/react/LexicalOnChangePlugin'

import * as lists from '@lexical/list'

import {useLexicalComposerContext} from '@lexical/react/LexicalComposerContext'

import React from 'react'

// statstrade-web.feature.civic.storyline-rich-text/Parser [24] 
export var Parser = new MarkdownIt({"html":false,"linkify":false}).disable("image");

// statstrade-web.feature.civic.storyline-rich-text/safeUrl [26] 
export function safeUrl(input){
  try{
    let url = new URL(input);
    return ["http:","https:"].includes(url.protocol) && !url.username && !url.password;
  }
  catch(error){
    return false;
  }
}

// statstrade-web.feature.civic.storyline-rich-text/BlockProse [31] 
export function BlockProse({value,sources}){
  let markdown = (value || "").replace(new RegExp("\\[\\[cite:([A-Za-z0-9_-]+)(?:\\|([^\\]]+))?\\]\\]","g"),function (marker,id,locator){
    let index = sources.findIndex(function (source){
      return source.id == id;
    });
    return (index >= 0) ? ("[Source " + (index + 1) + (locator ? (", " + locator.replace(new RegExp("[^A-Za-z0-9 .:#–-]","g"),"")) : "") + "](#editorial-source-" + id + ")") : marker;
  });
  return (
    <div
      className="st-edition-prose"
      dangerouslySetInnerHTML={{"__html":Parser.render(markdown)}}/>);
}

// statstrade-web.feature.civic.storyline-rich-text/Toolbar [38] 
export function Toolbar({sources}){
  let [editor] = useLexicalComposerContext();
  let [sourceId,setSourceId] = React.useState("");
  function command(id,value){
    editor.dispatchCommand(id,value);
  }
  function heading(kind){
    editor.update(function (){
      let range = lex.$getSelection();
      if(lex.$isRangeSelection(range)){
        selection.$setBlocksType(range,function (){
          return (kind == "paragraph") ? lex.$createParagraphNode() : rich.$createHeadingNode("h3");
        });
      }
    });
  }
  function link(){
    let url = window.prompt("Link URL (HTTP or HTTPS)");
    if(url && safeUrl(url)){
      command(links.TOGGLE_LINK_COMMAND,url);
    }
  }
  function cite(){
    if(sourceId){
      editor.update(function (){
        let selected = lex.$getSelection();
        let range = lex.$isRangeSelection(selected) ? selected : lex.$getRoot().selectEnd();
        range.insertText("[[cite:" + sourceId + "]]");
      });
    }
  }
  return (
    <div
      className="st-edition-rich__toolbar"
      role="group"
      aria-label="Chapter formatting">
      {[
        [
        "Bold",
        function (){
        command(lex.FORMAT_TEXT_COMMAND,"bold");
      }
      ],
        [
        "Italic",
        function (){
        command(lex.FORMAT_TEXT_COMMAND,"italic");
      }
      ],
        [
        "Heading",
        function (){
        heading("heading");
      }
      ],
        [
        "Paragraph",
        function (){
        heading("paragraph");
      }
      ],
        [
        "Bullets",
        function (){
        command(lists.INSERT_UNORDERED_LIST_COMMAND,null);
      }
      ],
        [
        "Numbered list",
        function (){
        command(lists.INSERT_ORDERED_LIST_COMMAND,null);
      }
      ],
        ["Link",link],
        [
        "Undo",
        function (){
        command(lex.UNDO_COMMAND,null);
      }
      ],
        [
        "Redo",
        function (){
        command(lex.REDO_COMMAND,null);
      }
      ]
      ].map(function ([label,action]){
        return (
          <button
            type="button"
            key={label}
            onMouseDown={function (event){
                event.preventDefault();
              }}
            onClick={action}>{label}
          </button>);
      })}
      {sources.length ? (
        <div className="st-edition-rich__citation">
          <select
            aria-label="Citation source"
            value={sourceId}
            onChange={function (e){
                setSourceId(e.target.value);
              }}>
            <option value="">Choose a source</option>
            {sources.map(function (item){
              return (
                <option key={item.id} value={item.id}>{item.title || item.id}</option>);
            })}
          </select>
          <button
            type="button"
            disabled={!sourceId}
            onMouseDown={function (event){
                event.preventDefault();
              }}
            onClick={cite}>Insert citation
          </button>
        </div>) : null}
    </div>);
}

// statstrade-web.feature.civic.storyline-rich-text/RichText [72] 
export function RichText({value,change,sources}){
  let last = React.useRef(value || "");
  let [error,setError] = React.useState(false);
  return (
    <div className="st-edition-rich">
      <span className="st-edition-rich__label">Chapter body</span>
      <LexicalComposer
        initialConfig={{
            "namespace":"StatstradeStoryline",
            "nodes":[
                rich.HeadingNode,
                rich.QuoteNode,
                lists.ListNode,
                lists.ListItemNode,
                links.LinkNode,
                code.CodeNode
              ],
            "theme":{
                "text":{"bold":"st-edition-bold","italic":"st-edition-italic"}
              },
            "onError":function (){
                setError(true);
              },
            "editorState":function (){
                md.$convertFromMarkdownString(value || "",md.TRANSFORMERS);
                last.current = md.$convertToMarkdownString(md.TRANSFORMERS);
              }
          }}>
        <Toolbar sources={sources}/>
        <RichTextPlugin
          contentEditable={(
              <ContentEditable className="st-edition-rich__body" aria-label="Chapter body"/>)}
          errorBoundary={LexicalErrorBoundary}/>
        <HistoryPlugin/>
        <ListPlugin/>
        <LinkPlugin validateUrl={safeUrl}/>
        <OnChangePlugin
          ignoreSelectionChange={true}
          onChange={function (state){
              state.read(function (){
                let markdown = md.$convertToMarkdownString(md.TRANSFORMERS);
                if(!(markdown == last.current)){
                  last.current = markdown;
                  change(markdown);
                }
              });
            }}/>
      </LexicalComposer>
      {error ? (
        <p role="alert">
          The chapter could not be edited. Switch sections and reopen the chapter.
        </p>) : null}
    </div>);
}